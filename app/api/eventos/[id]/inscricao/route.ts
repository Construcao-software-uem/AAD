import { verificarAcesso } from "@/lib/sessao";
import { lerId, respostaIdInvalido } from "@/lib/rotas";
import {
  inscreverUsuario,
  cancelarInscricao,
  ErroInscricao,
} from "@/services/inscricoes";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const acesso = await verificarAcesso(["comum"]);

  if (!acesso.ok) {
    return acesso.resposta;
  }

  const eventoId = lerId((await params).id);

  if (eventoId === null) {
    return respostaIdInvalido();
  }

  try {
    const resultado = await inscreverUsuario(
      acesso.usuario.id,
      eventoId
    );

    return Response.json(
      {
        titulo: "Inscrição confirmada",
        mensagem: "Sua inscrição foi realizada com sucesso!",
        ...resultado,
      },
      { status: 201 }
    );
  } catch (erro) {
    if (erro instanceof ErroInscricao) {
      return Response.json(
        {
          titulo: "Não foi possível realizar a inscrição",
          mensagem: erro.message,
          codigo: erro.codigo,
        },
        {
          status: erro.codigo === "EVENTO_NAO_ENCONTRADO" ? 404 : 409,
        }
      );
    }

    console.error("Erro ao realizar inscrição:", erro);

    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Não foi possível realizar a inscrição. Tente novamente.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const acesso = await verificarAcesso(["comum"]);

  if (!acesso.ok) {
    return acesso.resposta;
  }

  const eventoId = lerId((await params).id);

  if (eventoId === null) {
    return respostaIdInvalido();
  }

  try {
    await cancelarInscricao(acesso.usuario.id, eventoId);

    return Response.json({
      titulo: "Inscrição cancelada",
      mensagem: "Sua inscrição foi cancelada com sucesso!",
    });
  } catch (erro) {
    if (erro instanceof ErroInscricao) {
      return Response.json(
        {
          titulo: "Não foi possível cancelar a inscrição",
          mensagem: erro.message,
          codigo: erro.codigo,
        },
        {
          status: erro.codigo === "EVENTO_NAO_ENCONTRADO" ? 404 : 409,
        }
      );
    }

    console.error("Erro ao cancelar inscrição:", erro);

    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Não foi possível cancelar a inscrição. Tente novamente.",
      },
      { status: 500 }
    );
  }
}
