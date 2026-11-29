import { lerIdEvento, respostaIdInvalido } from "@/lib/api-eventos";
import { responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { listarAmigosNoEvento } from "@/services/amizades";

type Contexto = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const eventoId = lerIdEvento((await params).id);
  if (eventoId === null) return respostaIdInvalido();

  try {
    const amigos = await listarAmigosNoEvento(acesso.usuario.id, eventoId);
    return Response.json({ amigos }, { headers: { "Cache-Control": "no-store" } });
  } catch (erro) {
    return responderErro(erro, "listar amigos no evento");
  }
}
