import { lerIdEvento, respostaIdInvalido, respostaNaoEncontrado } from "@/lib/api-eventos";
import { transacao } from "@/lib/db";
import { lerId } from "@/lib/rotas";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { listarAmigos } from "@/services/amizades";
import { buscarEventoPublicoPorId } from "@/services/eventos";
import { notificarConviteEvento } from "@/services/notificacoes";

type Contexto = { params: Promise<{ id: string }> };

const lerIdsAmigos = (corpo: unknown): number[] | null => {
  if (!Array.isArray(corpo) || corpo.length === 0) return null;
  const ids = corpo.map((valor) => (typeof valor === "number" ? lerId(String(valor)) : null));
  return ids.every((id) => id !== null) ? [...new Set(ids as number[])] : null;
};

export async function POST(request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const eventoId = lerIdEvento((await params).id);
  if (eventoId === null) return respostaIdInvalido();

  const amigosIds = lerIdsAmigos(await request.json().catch(() => null));
  if (amigosIds === null) return corpoInvalido("Selecione pelo menos um amigo para compartilhar.");

  try {
    const evento = await buscarEventoPublicoPorId(eventoId);
    if (!evento) return respostaNaoEncontrado();

    const amigos = new Set((await listarAmigos(acesso.usuario.id)).map(({ id }) => id));
    const destinatarios = amigosIds.filter((id) => amigos.has(id));
    if (destinatarios.length === 0) return corpoInvalido("Só é possível compartilhar com seus amigos.");

    const remetente = { id: acesso.usuario.id, nome: acesso.usuario.nome };
    await transacao(async (cliente) => {
      for (const amigoId of destinatarios) {
        await notificarConviteEvento(cliente, amigoId, remetente, evento);
      }
    });

    const plural = destinatarios.length > 1 ? "amigos" : "amigo";
    return Response.json(
      { mensagem: `Evento compartilhado com ${destinatarios.length} ${plural}.` },
      { status: 201 }
    );
  } catch (erro) {
    return responderErro(erro, "compartilhar evento");
  }
}
