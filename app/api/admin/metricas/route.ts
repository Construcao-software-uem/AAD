import { verificarAcesso } from "@/lib/sessao";
import { obterMetricasPlataforma } from "@/services/administracao";
import { respostaErroModeracao } from "@/lib/rotas";

export async function GET() {
  const acesso = await verificarAcesso(["administrador"]);
  if (!acesso.ok) return acesso.resposta;

  try {
    const metricas = await obterMetricasPlataforma();
    return Response.json({ metricas });
  } catch (erro) {
    return respostaErroModeracao(erro);
  }
}