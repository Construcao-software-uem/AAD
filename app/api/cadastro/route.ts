import {
  cadastrarUsuario,
  ErroValidacao,
  EmailJaCadastradoError,
} from "@/services/autenticacao";
import type { DadosCadastro } from "@/types/usuario";

export async function POST(request: Request) {
  let dados: DadosCadastro;

  try {
    const corpo = await request.json();

    if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
      return Response.json(
        {
          titulo: "Dados inválidos",
          mensagem: "O corpo da requisição deve ser um objeto JSON.",
        },
        { status: 400 }
      );
    }

    dados = corpo as DadosCadastro;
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
    const usuario = await cadastrarUsuario(dados);

    return Response.json(
      { mensagem: "Cadastro realizado com sucesso!", usuario },
      { status: 201 }
    );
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

    if (erro instanceof EmailJaCadastradoError) {
      return Response.json(
        {
          titulo: "E-mail já cadastrado",
          mensagem: "Este e-mail já está em uso.",
          campos: [
            { campo: "email", mensagem: "Este e-mail já está cadastrado." },
          ],
        },
        { status: 409 }
      );
    }

    console.error("Erro ao cadastrar usuário:", erro);

    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Ocorreu um erro inesperado. Tente novamente mais tarde.",
      },
      { status: 500 }
    );
  }
}