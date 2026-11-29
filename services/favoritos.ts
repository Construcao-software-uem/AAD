import { consultar, transacao } from "@/lib/db";
import type { EventoFavorito } from "@/types/favorito";

export async function listarIdsEventosFavoritos(
  usuarioId: number
): Promise<number[]> {
  const { rows } = await consultar<{ evento_id: number }>(
    `SELECT evento_id
     FROM favorito
     WHERE usuario_id = $1`,
    [usuarioId]
  );

  return rows.map((registro) => registro.evento_id);
}

export async function listarIdsQueFavoritaram(eventoId: number): Promise<number[]> {
  const { rows } = await consultar<{ usuarioId: number }>(
    `SELECT usuario_id AS "usuarioId" FROM favorito WHERE evento_id = $1`,
    [eventoId]
  );
  return rows.map(({ usuarioId }) => usuarioId);
}

export async function favoritarEvento(
  usuarioId: number,
  eventoId: number
): Promise<boolean> {
  return transacao(async (cliente) => {
    const { rowCount } = await cliente.query(
      `SELECT id FROM evento
       WHERE id = $1 AND status = 'aprovado'
       FOR SHARE`,
      [eventoId]
    );

    if (!rowCount) return false;

    await cliente.query(
      `INSERT INTO favorito (usuario_id, evento_id)
       VALUES ($1, $2)
       ON CONFLICT (usuario_id, evento_id) DO NOTHING`,
      [usuarioId, eventoId]
    );

    return true;
  });
}

export async function desfavoritarEvento(
  usuarioId: number,
  eventoId: number
): Promise<void> {
  await consultar(
    `DELETE FROM favorito
     WHERE usuario_id = $1 AND evento_id = $2`,
    [usuarioId, eventoId]
  );
}

export async function listarFavoritosDoUsuario(
  usuarioId: number
): Promise<EventoFavorito[]> {
  const { rows } = await consultar<EventoFavorito>(
    `SELECT
       e.id AS "eventoId",
       e.titulo,
       e.categoria,
       e.data_hora_inicio AS "dataHoraInicio",
       e.data_hora_fim AS "dataHoraFim",
       e.local,
       e.imagem_capa AS "imagemCapa",
       e.status AS "statusEvento",
       (e.data_hora_fim <= NOW()) AS encerrado,
       f.criado_em AS "favoritadoEm"
     FROM favorito f
     JOIN evento e ON e.id = f.evento_id
     WHERE f.usuario_id = $1
     ORDER BY f.criado_em DESC, e.id DESC`,
    [usuarioId]
  );

  return rows;
}
