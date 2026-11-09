import { verificarAcesso } from "@/lib/sessao";
import { listarSolicitacoesPendentes } from "@/services/organizadores";

export async function GET() {
  const acesso = await verificarAcesso(["administrador"]);
  if (!acesso.ok) return acesso.resposta;

  try {
    const solicitacoes = await listarSolicitacoesPendentes();
    return Response.json({ solicitacoes });
  } catch (erro) {
    console.error("Erro ao listar solicitações:", erro);
    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Ocorreu um erro inesperado. Tente novamente mais tarde.",
      },
      { status: 500 }
    );
  }
}