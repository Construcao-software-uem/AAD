import { lerId } from "@/lib/rotas";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { removerAmizade } from "@/services/amizades";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const amigoId = lerId((await params).id);
  if (amigoId === null) return corpoInvalido("Identificador de usuário inválido.");

  try {
    return Response.json({ mensagem: await removerAmizade(acesso.usuario.id, amigoId) });
  } catch (erro) {
    return responderErro(erro, "remover amizade");
  }
}
