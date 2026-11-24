import { verificarAcesso } from "@/lib/sessao";
import { responderErro } from "@/lib/respostas-http";
import { listarNotificacoesDoUsuario } from "@/services/notificacoes";

export async function GET() {
  const acesso = await verificarAcesso();
  if (!acesso.ok) return acesso.resposta;

  try {
    const notificacoes = await listarNotificacoesDoUsuario(acesso.usuario.id);
    return Response.json({ notificacoes });
  } catch (erro) {
    return responderErro(erro, "listar notificações");
  }
}
