import { verificarAcesso } from "@/lib/sessao";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import {
  listarPreferenciasNotificacao,
  salvarPreferenciasNotificacao,
} from "@/services/preferencias-notificacao";

export async function GET() {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  try {
    const preferencias = await listarPreferenciasNotificacao(acesso.usuario.id);
    return Response.json({ preferencias });
  } catch (erro) {
    return responderErro(erro, "listar preferências de notificação");
  }
}

export async function PUT(request: Request) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const corpo: unknown = await request.json().catch(() => null);
  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
    return corpoInvalido();
  }

  try {
    await salvarPreferenciasNotificacao(acesso.usuario.id, (corpo as { preferencias?: unknown }).preferencias);
    return Response.json({ mensagem: "Preferências salvas." });
  } catch (erro) {
    return responderErro(erro, "salvar preferências de notificação");
  }
}
