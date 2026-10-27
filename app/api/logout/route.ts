import { encerrarSessao } from "@/lib/sessao";

export async function POST() {
  await encerrarSessao();
  return Response.json({ mensagem: "Sessão encerrada." });
}