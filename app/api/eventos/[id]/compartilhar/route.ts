import { lerIdEvento, respostaIdInvalido } from "@/lib/api-eventos";
import { transacao } from "@/lib/db";
import { responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { listarAmigos } from "@/services/amizades";
import { buscarEventoPublicoPorId } from "@/services/eventos";
import { notificarConviteEvento } from "@/services/notificacoes";

type Contexto = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const eventoId = lerIdEvento((await params).id);
  if (eventoId === null) return respostaIdInvalido();

  const eventoPublico = await buscarEventoPublicoPorId(eventoId);

  let amigos: number[];

  try {
    const corpo = await request.json();

    if (corpo === null || !Array.isArray(corpo)) {
      return Response.json(
        {
          titulo: "Dados inválidos",
          mensagem: "O corpo da requisição deve ser um objeto JSON.",
        },
        { status: 400 }
      );
    }

    amigos = corpo as number[];
  } catch {
    return Response.json(
      {
        titulo: "JSON inválido",
        mensagem: "Não foi possível interpretar o corpo da requisição.",
      },
      { status: 400 }
    );
  }

  try {
    transacao(async cliente => {
      if (eventoPublico === null) {
        return Response.json(
          {
            titulo: "Evento inválido",
            mensagem: "Não foi possível obter o evento solicitado.",
          },
          { status: 400 }
        );
      }

      const amigosPessoa = (await listarAmigos(acesso.usuario.id))
        .flatMap(amigo => amigo.id);

      amigos.forEach(amigoId => {
        if (amigosPessoa.includes(amigoId)) {
          notificarConviteEvento(
            cliente,
            amigoId,
            {
              nome: acesso.usuario.nome,
              id: acesso.usuario.id
            },
            {
              id: eventoPublico.id,
              titulo: eventoPublico.titulo
            }
          )
        }
      });
    })



    return Response.json(
      { mensagem: "Convites enviados com sucesso!" },
      { status: 201 }
    );
  } catch (erro) {
    return responderErro(erro, "convidar amigos para um evento");
  }
}
