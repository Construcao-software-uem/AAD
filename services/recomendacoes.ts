import { consultar } from "@/lib/db";
import { CONSULTA_EVENTOS_ELEGIVEIS, listarEventosElegiveis } from "@/services/eventos";
import type { EventoPublico } from "@/types/evento";
import type { Interesse } from "@/types/perfil";

const MINIMO_AMIGOS = 3;
const MINIMO_SEGUIDORES = 10;

type EventoRecomendado = EventoPublico & { temas: Interesse[] };

export async function listarRecomendacoes(usuarioId: number) {
  const { rows } = await consultar<EventoRecomendado>(
    `WITH elegiveis AS (${CONSULTA_EVENTOS_ELEGIVEIS}),
     seguidores AS (
       SELECT s.interesse_id, s.usuario_id,
              COUNT(*) OVER (PARTITION BY s.interesse_id) AS total
         FROM usuario_interesse meu
         JOIN usuario_interesse s ON s.interesse_id = meu.interesse_id
         JOIN usuario u ON u.id = s.usuario_id AND u.status = 'ativo'
        WHERE meu.usuario_id = $2
     ),
     confianca AS (
       SELECT i.evento_id, s.interesse_id, COUNT(*)::numeric / s.total AS taxa
         FROM seguidores s
         JOIN inscricao i ON i.usuario_id = s.usuario_id AND i.status = 'confirmada'
         JOIN elegiveis e ON e.id = i.evento_id
         JOIN evento_interesse ei ON ei.evento_id = e.id AND ei.interesse_id = s.interesse_id
        WHERE s.total >= $4
        GROUP BY i.evento_id, s.interesse_id, s.total
     ),
     temas AS (
       SELECT ei.evento_id,
              -- usa a maior taxa entre os temas em comum sem somar grupos sobrepostos
              MAX(c.taxa) AS confianca,
              json_agg(json_build_object('id', i.id, 'nome', i.nome) ORDER BY i.nome) AS lista
         FROM usuario_interesse ui
         JOIN evento_interesse ei ON ei.interesse_id = ui.interesse_id
         JOIN elegiveis e ON e.id = ei.evento_id
         JOIN interesse i ON i.id = ui.interesse_id
         LEFT JOIN confianca c ON c.evento_id = ei.evento_id AND c.interesse_id = ei.interesse_id
        WHERE ui.usuario_id = $2
        GROUP BY ei.evento_id
     ),
     amigos AS (
       SELECT u.id FROM amizade a
         JOIN usuario u ON u.id = CASE WHEN a.solicitante_id = $2
                                       THEN a.destinatario_id ELSE a.solicitante_id END
        WHERE $2 IN (a.solicitante_id, a.destinatario_id)
          AND a.status = 'aceita' AND u.status = 'ativo'
     ),
     -- abaixo do minimo, os amigos contam apenas na popularidade geral
     inscricoes AS (
       SELECT i.evento_id, COUNT(*) AS total,
              CASE WHEN COUNT(a.id) >= $3 THEN COUNT(a.id) ELSE 0 END AS amigos
         FROM inscricao i
         JOIN elegiveis e ON e.id = i.evento_id
         LEFT JOIN amigos a ON a.id = i.usuario_id
        WHERE i.status = 'confirmada'
        GROUP BY i.evento_id
     )
     -- os sinais sociais ficam no servidor; somente os temas acompanham o evento
     SELECT e.*, COALESCE(t.lista, '[]'::json) AS temas
       FROM elegiveis e
       LEFT JOIN temas t ON t.evento_id = e.id
       LEFT JOIN inscricoes i ON i.evento_id = e.id
      WHERE t.evento_id IS NOT NULL OR i.amigos > 0
      ORDER BY (t.evento_id IS NOT NULL AND COALESCE(i.amigos, 0) > 0) DESC,
               COALESCE(i.amigos, 0) DESC, COALESCE(t.confianca, 0) DESC,
               COALESCE(i.total, 0) DESC,
               e."dataHoraInicio", e.id`,
    ["aprovado", usuarioId, MINIMO_AMIGOS, MINIMO_SEGUIDORES]
  );

  if (rows.length > 0) return { tipo: "recomendados" as const, eventos: rows };

  return { tipo: "proximos" as const, eventos: await listarEventosElegiveis(usuarioId) };
}
