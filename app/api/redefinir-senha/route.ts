import { ErroValidacao } from "@/services/autenticacao";
import {
  redefinirSenha,
  TokenRecuperacaoInvalidoError,
} from "@/services/rec-senha";

export async function POST(request: Request) {
  let corpo: unknown;

  try {
    corpo = await request.json();
  } catch {
    return Response.json(
      {
        titulo: "JSON inválido",
        mensagem: "Não foi possível interpretar o corpo da requisição.",
      },
      { status: 400 }
    );
  }

  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
    return Response.json(
      {
        titulo: "Dados inválidos",
        mensagem: "O corpo da requisição deve ser um objeto JSON.",
      },
      { status: 400 }
    );
  }

  const { token, senha, senhaConfirmada } = corpo as {
    token?: unknown;
    senha?: unknown;
    senhaConfirmada?: unknown;
  };

  try {
    await redefinirSenha(token, senha, senhaConfirmada);

    return Response.json({ mensagem: "Senha redefinida com sucesso!" });
  } catch (erro) {
    if (erro instanceof ErroValidacao) {
      return Response.json(
        {
          titulo: "Erro de validação",
          mensagem: "Verifique os campos e tente novamente.",
          campos: erro.campos,
        },
        { status: 400 }
      );
    }

    if (erro instanceof TokenRecuperacaoInvalidoError) {
      return Response.json(
        { titulo: "Link inválido ou expirado", mensagem: erro.message },
        { status: 400 }
      );
    }

    console.error("Erro ao redefinir senha.");
    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Ocorreu um erro inesperado. Tente novamente mais tarde.",
      },
      { status: 500 }
    );
  }
}
