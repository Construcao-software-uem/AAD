import { lerIdEvento, respostaIdInvalido } from "@/lib/api-eventos";
import { pool } from "@/lib/db";
import { responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { listarAmigos } from "@/services/amizades";
import { buscarEventoPublicoPorId } from "@/services/eventos";
import { listarInscritosConfirmados } from "@/services/inscricoes";
import { buscarInteressesDoEvento } from "@/services/interesses";
import { notificarConviteEvento } from "@/services/notificacoes";
import { AmigoNoEvento } from "@/types/amizade";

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
    const cliente = await pool.connect();

    amigos.forEach(amigoId => {
      notificarConviteEvento(
        cliente,
        amigoId,
        {
          nome: acesso.usuario.nome,
          id: acesso.usuario.id
        },
        {
          id: eventoPublico?.id ?? 0,
          titulo: eventoPublico?.titulo ?? "erro"
        }
      )
    });



    return Response.json(
      { mensagem: "Convites enviados com sucesso!" },
      { status: 201 }
    );
  } catch (erro) {
    return responderErro(erro, "convidar amigos para um evento");
  }
}
