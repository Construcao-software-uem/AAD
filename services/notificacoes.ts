import type { PoolClient } from "pg";
import { consultar } from "@/lib/db";
import type {
  Notificacao,
  NovaNotificacao,
  TipoNotificacao,
  TipoOrigemNotificacao,
} from "@/types/notificacao";

const LIMITE_PADRAO_LISTAGEM = 20;

type LinhaNotificacao = {
  id: number;
  usuarioId: number;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string;
  origemTipo: TipoOrigemNotificacao;
  origemId: number;
  lidaEm: Date | null;
  criadoEm: Date;
};

export async function criarNotificacoes(
  cliente: PoolClient,
  notificacoes: NovaNotificacao[]
): Promise<number[]> {
  if (notificacoes.length === 0) return [];

  const { rows } = await cliente.query<{ id: number }>(
    `INSERT INTO notificacao (usuario_id, tipo, titulo, mensagem, origem_tipo, origem_id)
     SELECT * FROM UNNEST($1::int[], $2::text[], $3::text[], $4::text[], $5::text[], $6::int[])
     RETURNING id`,
    [
      notificacoes.map((n) => n.usuarioId),
      notificacoes.map((n) => n.tipo),
      notificacoes.map((n) => n.titulo),
      notificacoes.map((n) => n.mensagem),
      notificacoes.map((n) => n.origem.tipo),
      notificacoes.map((n) => n.origem.id),
    ]
  );
  return rows.map((linha) => linha.id);
}

export async function listarNotificacoesDoUsuario(
  usuarioId: number,
  limite = LIMITE_PADRAO_LISTAGEM
): Promise<Notificacao[]> {
  const { rows } = await consultar<LinhaNotificacao>(
    `SELECT id,
            usuario_id  AS "usuarioId",
            tipo,
            titulo,
            mensagem,
            origem_tipo AS "origemTipo",
            origem_id   AS "origemId",
            lida_em     AS "lidaEm",
            criado_em   AS "criadoEm"
       FROM notificacao
      WHERE usuario_id = $1
      ORDER BY criado_em DESC, id DESC
      LIMIT $2`,
    [usuarioId, limite]
  );
  return rows.map(paraNotificacao);
}

export async function marcarNotificacaoComoLida(
  id: number,
  usuarioId: number
): Promise<boolean> {
  const { rowCount } = await consultar(
    `UPDATE notificacao
        SET lida_em = COALESCE(lida_em, NOW())
      WHERE id = $1 AND usuario_id = $2`,
    [id, usuarioId]
  );
  return rowCount === 1;
}

const paraNotificacao = ({ origemTipo, origemId, ...linha }: LinhaNotificacao): Notificacao => ({
  ...linha,
  origem: { tipo: origemTipo, id: origemId },
});
