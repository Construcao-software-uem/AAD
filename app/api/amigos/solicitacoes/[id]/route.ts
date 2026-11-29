import { lerId } from "@/lib/rotas";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { aceitarSolicitacao, cancelarSolicitacao, recusarSolicitacao } from "@/services/amizades";
import { notificarSolicitacaoAmigoAceita } from "@/services/notificacoes";
import { transacao } from "@/lib/db";

type Contexto = { params: Promise<{ id: string }> };

const RESPOSTAS = { aceitar: aceitarSolicitacao, recusar: recusarSolicitacao };

export async function PATCH(request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const solicitacaoId = lerId((await params).id);
  if (solicitacaoId === null) return corpoInvalido("Identificador de solicitação inválido.");

  const corpo = await request.json().catch(() => null);
  const acao: unknown = corpo?.acao;
  if (acao !== "aceitar" && acao !== "recusar") return corpoInvalido("Informe se deseja aceitar ou recusar.");

  try {
    const mensagem = await RESPOSTAS[acao](solicitacaoId, acesso.usuario.id);

    // Não existe notificação equivalente para a rejeição para a segurança do solicitado
    if (acao === "aceitar") {
      const solicitanteId = await aceitarSolicitacao(solicitacaoId, acesso.usuario.id);

      await transacao(async cliente => {
        notificarSolicitacaoAmigoAceita(cliente, { id: acesso.usuario.id, nome: acesso.usuario.nome }, solicitanteId);
      });

      return Response.json({ mensagem });
    } else {
      const mensagem = recusarSolicitacao(solicitacaoId, acesso.usuario.id);
      return Response.json({ mensagem });
    }
  } catch (erro) {
    return responderErro(erro, "responder solicitação de amizade");
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const solicitacaoId = lerId((await params).id);
  if (solicitacaoId === null) return corpoInvalido("Identificador de solicitação inválido.");

  try {
    const mensagem = await cancelarSolicitacao(solicitacaoId, acesso.usuario.id);
    return Response.json({ mensagem });
  } catch (erro) {
    return responderErro(erro, "cancelar solicitação de amizade");
  }
}
