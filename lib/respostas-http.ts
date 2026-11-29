import { EmailJaCadastradoError, ErroValidacao,} from "@/services/autenticacao";
import { UsuarioNaoEncontradoError } from "@/services/perfil";
import { ErroAmizade } from "@/services/amizades";

export function corpoInvalido(
  mensagem = "O corpo da requisição deve ser um objeto JSON."
): Response {
  return Response.json({ titulo: "Dados inválidos", mensagem }, { status: 400 });
}

export function responderErro(erro: unknown, contexto: string): Response {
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

  if (erro instanceof EmailJaCadastradoError) {
    return Response.json(
      {
        titulo: "E-mail já cadastrado",
        mensagem: "Este e-mail já está em uso.",
        campos: [{ campo: "email", mensagem: "Este e-mail já está cadastrado." }],
      },
      { status: 409 }
    );
  }

  if (erro instanceof ErroAmizade) {
    return Response.json(
      { titulo: "Ação não permitida", mensagem: erro.message },
      { status: erro.status }
    );
  }

  if (erro instanceof UsuarioNaoEncontradoError) {
    return Response.json(
      { titulo: "Usuário não encontrado", mensagem: erro.message },
      { status: 404 }
    );
  }

  console.error(`Erro ao ${contexto}:`, erro);
  return Response.json(
    {
      titulo: "Erro interno",
      mensagem: "Ocorreu um erro inesperado. Tente novamente mais tarde.",
    },
    { status: 500 }
  );
}