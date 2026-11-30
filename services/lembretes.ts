import { transacao } from "@/lib/db";
import { FUSO_HORARIO_EVENTOS } from "@/lib/limites-evento";
import { entregarPorEmail, notificarLembreteDeEvento } from "@/services/notificacoes";

const ANTECEDENCIA_LEMBRETE = "2 days";
const AGORA = `(CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')`;

type LembretePendente = {
  id: number;
  titulo: string;
  data: string;
  hora: string;
  inscritos: number[];
};

export async function gerarLembretesDeEventos(): Promise<number> {
  const envios: number[] = [];

  const lembretes = await transacao(async (cliente) => {
    const { rows } = await cliente.query<LembretePendente>(
      `WITH novos AS (
         INSERT INTO lembrete_evento (usuario_id, evento_id)
         SELECT i.usuario_id, e.id
           FROM inscricao i
           JOIN evento e ON e.id = i.evento_id
           JOIN usuario u ON u.id = i.usuario_id
          WHERE i.status = 'confirmada'
            AND e.status = 'aprovado'
            AND u.status = 'ativo'
            AND e.data_hora_inicio > ${AGORA}
            AND e.data_hora_inicio <= ${AGORA} + $1::interval
         ON CONFLICT DO NOTHING
         RETURNING usuario_id, evento_id
       )
       SELECT e.id, e.titulo,
              to_char(e.data_hora_inicio, 'DD/MM') AS data,
              to_char(e.data_hora_inicio, 'HH24:MI') AS hora,
              array_agg(n.usuario_id ORDER BY n.usuario_id) AS inscritos
         FROM novos n
         JOIN evento e ON e.id = n.evento_id
        GROUP BY e.id`,
      [ANTECEDENCIA_LEMBRETE]
    );

    for (const { inscritos, ...evento } of rows) {
      await notificarLembreteDeEvento(cliente, evento, inscritos, (ids) => envios.push(...ids));
    }
    return rows;
  });

  if (envios.length > 0) await entregarPorEmail(envios);
  return lembretes.reduce((total, { inscritos }) => total + inscritos.length, 0);
}
