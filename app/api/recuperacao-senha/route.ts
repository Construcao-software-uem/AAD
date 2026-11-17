import { solicitarRecuperacaoSenha } from "@/services/rec-senha";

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

  const { email } = corpo as { email?: unknown };

  if (
    typeof email !== "string" ||
    email.trim().length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return Response.json(
      {
        titulo: "Dados inválidos",
        mensagem: "Informe um e-mail válido.",
      },
      { status: 400 }
    );
  }

  try {
    await solicitarRecuperacaoSenha(email);

    return Response.json({
      mensagem:
        "Se o e-mail estiver cadastrado, você receberá as instruções para redefinir sua senha.",
    });
  } catch (erro) {
    console.error("Erro ao solicitar recuperação de senha:", erro);

    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Ocorreu um erro inesperado. Tente novamente mais tarde.",
      },
      { status: 500 }
    );
  }
}
