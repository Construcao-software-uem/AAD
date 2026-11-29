import { responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { listarAmigos } from "@/services/amizades";

export async function GET() {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  try {
    return Response.json({ amigos: await listarAmigos(acesso.usuario.id) });
  } catch (erro) {
    return responderErro(erro, "listar amigos");
  }
}
