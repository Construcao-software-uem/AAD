import { lerCapa } from "@/lib/capas";

export async function GET(_request: Request, { params }: { params: Promise<{ nome: string }> }) {
  const { nome } = await params;
  const capa = await lerCapa(nome);
  if (!capa) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(capa.dados), {
    headers: {
      "Content-Type": capa.tipo,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
