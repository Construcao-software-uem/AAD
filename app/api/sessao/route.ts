import { consultarSessao } from "@/lib/sessao";

async function responder(renovar = false) {
  const sessao = await consultarSessao(renovar);
  const headers = { "Cache-Control": "no-store" };

  if (!sessao) {
    return Response.json(
      { titulo: "Não autenticado", mensagem: "Faça login para continuar." },
      { status: 401, headers }
    );
  }

  const { usuario, expiraEm } = sessao;
  return Response.json({ usuario, tempoRestante: Math.max(0, expiraEm - Date.now()) }, { headers });
}

export async function GET() {
  return responder();
}

export async function POST(requisicao: Request) {
  // o cabecalho personalizado impede renovacao via formulario de outro site
  if (requisicao.headers.get("X-Atividade-AAD") !== "1") {
    return new Response(null, { status: 403 });
  }
  return responder(true);
}
