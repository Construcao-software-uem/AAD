import { verificarAcesso } from "@/lib/sessao";
import { responderErro } from "@/lib/respostas-http";
import { listarContas } from "@/services/contas";

export async function GET(request: Request) {
  const acesso = await verificarAcesso(["administrador"]);
  if (!acesso.ok) return acesso.resposta;

  const parametros = new URL(request.url).searchParams;

  try {
    const contas = await listarContas(
      parametros.get("ordenacao") ?? "recentes",
      parametros.get("busca") ?? "",
      parametros.get("filtro") ?? ""
    );
    return Response.json({ contas }, { headers: { "Cache-Control": "no-store" } });
  } catch (erro) {
    return responderErro(erro, "listar contas");
  }
}
