import { responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { buscarUsuarios } from "@/services/amizades";

export async function GET(request: Request) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const busca = new URL(request.url).searchParams.get("busca") ?? "";

  try {
    const usuarios = await buscarUsuarios(acesso.usuario.id, busca);
    return Response.json({ usuarios }, { headers: { "Cache-Control": "no-store" } });
  } catch (erro) {
    return responderErro(erro, "buscar usuários");
  }
}
