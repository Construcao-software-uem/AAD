import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { buscarPrivacidade, salvarPrivacidade } from "@/services/amizades";

export async function GET() {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  try {
    return Response.json({ privacidade: await buscarPrivacidade(acesso.usuario.id) });
  } catch (erro) {
    return responderErro(erro, "buscar privacidade");
  }
}

export async function PUT(request: Request) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const corpo = await request.json().catch(() => null);
  const { mostrarInscricoes, mostrarFavoritos } = corpo ?? {};
  if (typeof mostrarInscricoes !== "boolean" || typeof mostrarFavoritos !== "boolean") {
    return corpoInvalido("Informe as preferências de privacidade.");
  }

  try {
    const mensagem = await salvarPrivacidade(acesso.usuario.id, { mostrarInscricoes, mostrarFavoritos });
    return Response.json({ mensagem });
  } catch (erro) {
    return responderErro(erro, "salvar privacidade");
  }
}
