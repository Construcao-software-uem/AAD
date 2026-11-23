import { verificarAcesso } from "@/lib/sessao";
import { listarEventosPendentes } from "@/services/administracao";
import { respostaErroModeracao } from "@/lib/rotas";

export async function GET() {
  const acesso = await verificarAcesso(["administrador"]);
  if (!acesso.ok) return acesso.resposta;

  try {
    const eventos = await listarEventosPendentes();
    return Response.json({ eventos });
  } catch (erro) {
    return respostaErroModeracao(erro);
  }
}