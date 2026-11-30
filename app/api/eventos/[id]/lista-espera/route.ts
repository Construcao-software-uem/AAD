import { verificarAcesso } from "@/lib/sessao";
import { lerId, respostaIdInvalido } from "@/lib/rotas";
import {
  entrarNaListaEspera,
  sairDaListaEspera,
  ErroInscricao,
} from "@/services/inscricoes";

type Contexto = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);

  if (!acesso.ok) {
    return acesso.resposta;
  }

  const eventoId = lerId((await params).id);

  if (eventoId === null) {
    return respostaIdInvalido();
  }

  try {
    const resultado = await entrarNaListaEspera(acesso.usuario.id, eventoId);

    return Response.json(
      {
        titulo: "Você entrou na lista de espera",
        mensagem: `Você está na posição ${resultado.posicao} da fila. Avisaremos se uma vaga for liberada.`,
        ...resultado,
      },
      { status: 201 }
    );
  } catch (erro) {
    if (erro instanceof ErroInscricao) {
      return Response.json(
        {
          titulo: "Não foi possível entrar na lista de espera",
          mensagem: erro.message,
          codigo: erro.codigo,
        },
        { status: erro.codigo === "EVENTO_NAO_ENCONTRADO" ? 404 : 409 }
      );
    }

    console.error("Erro ao entrar na lista de espera:", erro);

    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Não foi possível entrar na lista de espera. Tente novamente.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);

  if (!acesso.ok) {
    return acesso.resposta;
  }

  const eventoId = lerId((await params).id);

  if (eventoId === null) {
    return respostaIdInvalido();
  }

  try {
    await sairDaListaEspera(acesso.usuario.id, eventoId);

    return Response.json({
      titulo: "Você saiu da lista de espera",
      mensagem: "Você não está mais na lista de espera deste evento.",
    });
  } catch (erro) {
    if (erro instanceof ErroInscricao) {
      return Response.json(
        {
          titulo: "Não foi possível sair da lista de espera",
          mensagem: erro.message,
          codigo: erro.codigo,
        },
        { status: 409 }
      );
    }

    console.error("Erro ao sair da lista de espera:", erro);

    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Não foi possível sair da lista de espera. Tente novamente.",
      },
      { status: 500 }
    );
  }
}
