import { consultar } from "@/lib/db";
import type { EstatisticasEvento, InscricaoRecente, DistribuicaoCurso} from "@/types/estatisticas";

export async function obterEstatisticasEvento(
  eventoId: number
): Promise<EstatisticasEvento | null> {

  const { rows } = await consultar<EstatisticasEvento>(
    `SELECT
        e.total_visualizacoes AS "totalVisualizacoes",
        e.capacidade_maxima AS "capacidadeMaxima",

        (SELECT COUNT(*) FROM inscricao
         WHERE evento_id = e.id)::int AS "totalInscricoes",

        (SELECT COUNT(*) FROM inscricao
         WHERE evento_id = e.id
         AND status = 'confirmada')::int AS "inscricoesConfirmadas",

        (SELECT COUNT(*) FROM inscricao
         WHERE evento_id = e.id
         AND status = 'cancelada')::int AS "inscricoesCanceladas",

        (SELECT COUNT(*) FROM lista_espera
         WHERE evento_id = e.id
         AND status = 'ativa')::int AS "listaEspera"

     FROM evento e
     WHERE e.id = $1`,
    [eventoId]
  );

  return rows[0] ?? null;
}

export async function listarInscricoesRecentes(
  eventoId: number
): Promise<InscricaoRecente[]> {
  const { rows } = await consultar<InscricaoRecente>(
    `SELECT
        i.id,
        u.nome,
        i.data_inscricao::text AS "dataInscricao",
        ARRAY(
          SELECT uc.curso
          FROM usuario_curso uc
          WHERE uc.usuario_id = u.id
          ORDER BY uc.curso
        ) AS cursos
     FROM inscricao i
     JOIN usuario u ON u.id = i.usuario_id
     WHERE i.evento_id = $1
       AND i.status = 'confirmada'
     ORDER BY i.data_inscricao DESC, i.id DESC
     LIMIT 5`,
    [eventoId]
  );

  return rows;
}

export async function obterDistribuicaoCursos(
  eventoId: number
): Promise<DistribuicaoCurso[]> {
  const { rows } = await consultar<DistribuicaoCurso>(
    `SELECT
        COALESCE(uc.curso, 'Não informado') AS curso,
        COUNT(DISTINCT i.usuario_id)::int AS quantidade
     FROM inscricao i
     LEFT JOIN usuario_curso uc
       ON uc.usuario_id = i.usuario_id
     WHERE i.evento_id = $1
       AND i.status = 'confirmada'
     GROUP BY COALESCE(uc.curso, 'Não informado')
     ORDER BY quantidade DESC, curso`,
    [eventoId]
  );

  return rows;
}