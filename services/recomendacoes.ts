import { consultar } from "@/lib/db";
import type { Interesse } from "@/types/perfil";

export async function buscarTemasEmComumPorEvento(usuarioId: number) {
  const { rows } = await consultar<{ eventoId: number; temas: Interesse[] }>(
    `SELECT ei.evento_id AS "eventoId",
            json_agg(json_build_object('id', i.id, 'nome', i.nome) ORDER BY i.nome) AS temas
       FROM usuario_interesse ui
       JOIN evento_interesse ei ON ei.interesse_id = ui.interesse_id
       JOIN interesse i ON i.id = ui.interesse_id
      WHERE ui.usuario_id = $1
      GROUP BY ei.evento_id`,
    [usuarioId]
  );
  return rows;
}

// Sinal interno de ordenação. A resposta ao navegador deve omitir essa contagem.
export async function contarInscricoesDeAmigosPorEvento(usuarioId: number) {
  const { rows } = await consultar<{ eventoId: number; amigosInscritos: number }>(
    `SELECT i.evento_id AS "eventoId", COUNT(*)::integer AS "amigosInscritos"
       FROM amizade a
       JOIN usuario amigo ON amigo.id = CASE WHEN a.solicitante_id = $1
                                             THEN a.destinatario_id ELSE a.solicitante_id END
       JOIN inscricao i ON i.usuario_id = amigo.id
      WHERE $1 IN (a.solicitante_id, a.destinatario_id)
        AND a.status = 'aceita' AND amigo.status = 'ativo' AND i.status = 'confirmada'
      GROUP BY i.evento_id`,
    [usuarioId]
  );
  return rows;
}
