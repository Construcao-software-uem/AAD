import { registrarVisualizacaoEvento } from "@/services/eventos";

type Props = {
  params: Promise<{ id: string }>;
};

export async function POST(requisicao: Request, { params }: Props) {
  if (requisicao.headers.get("X-Visualizacao-AAD") !== "1") {
    return new Response(null, { status: 403 });
  }

  const { id } = await params;
  const eventoId = Number(id);

  if (!Number.isSafeInteger(eventoId) || eventoId <= 0 || eventoId > 2147483647) {
    return new Response(null, { status: 400 });
  }

  await registrarVisualizacaoEvento(eventoId);

  return new Response(null, { status: 204 });
}