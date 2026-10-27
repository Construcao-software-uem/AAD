import { obterUsuarioLogado } from "@/lib/sessao";

export async function GET() {
  const usuario = await obterUsuarioLogado();

  if (!usuario) {
    return Response.json(
      { titulo: "Não autenticado", mensagem: "Faça login para continuar." },
      { status: 401 }
    );
  }

  return Response.json({ usuario });
}