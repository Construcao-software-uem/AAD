import { consultar, transacao } from "@/lib/db";
import { notificarSituacaoConta } from "@/services/notificacoes";
import type { TipoNotificacaoConta } from "@/types/notificacao";
import type { PerfilUsuario } from "@/types/usuario";

export interface SolicitacaoOrganizador {
  id: number;
  nome: string;
  email: string;
  cursos: string[];
  tipo_organizador: string | null;
  nome_entidade: string | null;
  criado_em: Date;
}

export type DecisaoSolicitacao = "aprovar" | "recusar";

type ResultadoDecisao = {
  status: string;
  perfil: PerfilUsuario;
  notificacao: TipoNotificacaoConta;
};

const RESULTADO_POR_DECISAO: Record<DecisaoSolicitacao, ResultadoDecisao> = {
  aprovar: { status: "aprovada", perfil: "organizador", notificacao: "conta_aprovada" },
  recusar: { status: "recusada", perfil: "comum", notificacao: "conta_recusada" },
};

export class SolicitacaoNaoPendenteError extends Error {
  constructor() {
    super("Solicitação não encontrada ou já decidida.");
    this.name = "SolicitacaoNaoPendenteError";
  }
}

export async function listarSolicitacoesPendentes(): Promise<SolicitacaoOrganizador[]> {
  const resultado = await consultar<SolicitacaoOrganizador>(
    `SELECT u.id, u.nome, u.email, u.tipo_organizador, u.nome_entidade, u.criado_em,
            COALESCE(
              (SELECT array_agg(uc.curso ORDER BY uc.curso)
                 FROM usuario_curso uc
                WHERE uc.usuario_id = u.id),
              '{}'
            ) AS cursos
       FROM usuario u
      WHERE u.status_solicitacao = 'pendente' AND u.perfil = 'comum'
      ORDER BY u.criado_em, u.id`
  );
  return resultado.rows;
}
export async function decidirSolicitacao(
  usuarioId: number,
  decisao: DecisaoSolicitacao
): Promise<void> {
  const { status, perfil, notificacao } = RESULTADO_POR_DECISAO[decisao];

  await transacao(async (client) => {
    const resultado = await client.query(
      `UPDATE usuario
          SET status_solicitacao = $2, perfil = $3
        WHERE id = $1 AND status_solicitacao = 'pendente' AND perfil = 'comum'
        RETURNING id`,
      [usuarioId, status, perfil]
    );

    if (resultado.rowCount === 0) throw new SolicitacaoNaoPendenteError();

    await notificarSituacaoConta(client, { id: usuarioId, nome: "" }, notificacao);
  });
}
