import { lerId } from "@/lib/rotas";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { buscarPerfilUsuario } from "@/services/amizades";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const usuarioId = lerId((await params).id);
  if (usuarioId === null) return corpoInvalido("Identificador de usuário inválido.");

  try {
    return Response.json({ usuario: await buscarPerfilUsuario(acesso.usuario.id, usuarioId) });
  } catch (erro) {
    return responderErro(erro, "buscar perfil de usuário");
  }
}
