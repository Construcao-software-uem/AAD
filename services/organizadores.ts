import { consultar } from "@/lib/db";

export interface SolicitacaoOrganizador {
  id: number;
  nome: string;
  email: string;
  curso: string | null;
  tipo_organizador: string | null;
  nome_entidade: string | null;
  criado_em: Date;
}

export type DecisaoSolicitacao = "aprovar" | "recusar";

export class SolicitacaoNaoPendenteError extends Error {
  constructor() {
    super("Solicitação não encontrada ou já decidida.");
    this.name = "SolicitacaoNaoPendenteError";
  }
}

export async function listarSolicitacoesPendentes(): Promise<SolicitacaoOrganizador[]> {
  const resultado = await consultar<SolicitacaoOrganizador>(
    `SELECT id, nome, email, curso, tipo_organizador, nome_entidade, criado_em
       FROM usuario
      WHERE status_solicitacao = 'pendente' AND perfil = 'comum'
      ORDER BY criado_em, id`
  );
  return resultado.rows;
}

// Aprovar: perfil passa a 'organizador'. Recusar: continua 'comum'.
// O WHERE só atualiza solicitações ainda pendentes, então decidir duas vezes não tem efeito.
// H017: a notificação do usuário deve ser disparada a partir daqui.
export async function decidirSolicitacao(
  usuarioId: number,
  decisao: DecisaoSolicitacao
): Promise<void> {
  const aprovar = decisao === "aprovar";

  const resultado = await consultar<{ id: number }>(
    `UPDATE usuario
        SET status_solicitacao = $2, perfil = $3
      WHERE id = $1 AND status_solicitacao = 'pendente' AND perfil = 'comum'
      RETURNING id`,
    [usuarioId, aprovar ? "aprovada" : "recusada", aprovar ? "organizador" : "comum"]
  );

  if (resultado.rows.length === 0) throw new SolicitacaoNaoPendenteError();
}