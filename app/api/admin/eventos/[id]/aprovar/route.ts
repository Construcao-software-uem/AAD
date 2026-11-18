import { verificarAcesso } from "@/lib/sessao";
import { aprovarEvento } from "@/services/administracao";
import { lerId, respostaIdInvalido, respostaErroModeracao } from "@/lib/rotas";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const acesso = await verificarAcesso(["administrador"]);
  if (!acesso.ok) return acesso.resposta;

  const eventoId = lerId((await params).id);
  if (eventoId === null) return respostaIdInvalido();

  try {
    await aprovarEvento(eventoId, acesso.usuario.id);
    return Response.json({ mensagem: "Evento aprovado com sucesso!" });
  } catch (erro) {
    return respostaErroModeracao(erro);
  }
}