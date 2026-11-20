import { consultar } from "@/lib/db";
import type { DisponibilidadeInscricao } from "@/types/inscricao";

export async function obterDisponibilidadeInscricao(
  eventoId: number,
  usuarioId: number | null = null
): Promise<DisponibilidadeInscricao | null> {
  const { rows } = await consultar<DisponibilidadeInscricao>(
    `SELECT
       e.id AS "eventoId",
       e.capacidade_maxima AS "capacidadeMaxima",
       GREATEST(
         e.capacidade_maxima - (
           SELECT COUNT(*)::int
           FROM inscricao i
           WHERE i.evento_id = e.id
             AND i.status = 'confirmada'
         ),
         0
       ) AS "vagasRestantes",
       e.status AS "statusEvento",
       iu.status AS "statusInscricao",
       (e.data_hora_fim <= NOW()) AS encerrado
     FROM evento e
     LEFT JOIN inscricao iu
       ON iu.evento_id = e.id
       AND iu.usuario_id = $2
     WHERE e.id = $1`,
    [eventoId, usuarioId]
  );

  return rows[0] ?? null;
}