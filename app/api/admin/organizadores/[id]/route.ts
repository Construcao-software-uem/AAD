import { verificarAcesso } from "@/lib/sessao";
import {
  decidirSolicitacao,
  SolicitacaoNaoPendenteError,
} from "@/services/organizadores";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const acesso = await verificarAcesso(["administrador"]);
  if (!acesso.ok) return acesso.resposta;

  const { id } = await params;
  const usuarioId = Number(id);

  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    return Response.json(
      { titulo: "Dados inválidos", mensagem: "Identificador de usuário inválido." },
      { status: 400 }
    );
  }

  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return Response.json(
      {
        titulo: "JSON inválido",
        mensagem: "Não foi possível interpretar o corpo da requisição.",
      },
      { status: 400 }
    );
  }

  const decisao = (corpo as { decisao?: unknown } | null)?.decisao;
  if (decisao !== "aprovar" && decisao !== "recusar") {
    return Response.json(
      { titulo: "Dados inválidos", mensagem: 'Informe a decisão: "aprovar" ou "recusar".' },
      { status: 400 }
    );
  }

  try {
    await decidirSolicitacao(usuarioId, decisao);

    return Response.json({
      mensagem: decisao === "aprovar" ? "Solicitação aprovada." : "Solicitação recusada.",
    });
  } catch (erro) {
    if (erro instanceof SolicitacaoNaoPendenteError) {
      return Response.json(
        {
          titulo: "Solicitação indisponível",
          mensagem: "Esta solicitação não existe ou já foi decidida.",
        },
        { status: 409 }
      );
    }

    console.error("Erro ao decidir solicitação:", erro);
    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Ocorreu um erro inesperado. Tente novamente mais tarde.",
      },
      { status: 500 }
    );
  }
}