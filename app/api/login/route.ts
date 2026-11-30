import { autenticar, ContaDesativadaError } from "@/services/autenticacao";
import { iniciarSessao } from "@/lib/sessao";
import { rotaInicialPorPerfil } from "@/lib/navegacao";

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

  const { email, senha, manterConectado } = corpo as {
    email?: unknown;
    senha?: unknown;
    manterConectado?: unknown;
  };

  if (
    typeof email !== "string" ||
    typeof senha !== "string" ||
    !email.trim() ||
    !senha
  ) {
    return Response.json(
      { titulo: "Dados inválidos", mensagem: "Informe e-mail e senha." },
      { status: 400 }
    );
  }

  try {
    const usuario = await autenticar(email, senha);

    if (!usuario) {
      return Response.json(
        {
          titulo: "Credenciais inválidas",
          mensagem: "E-mail ou senha incorretos.",
        },
        { status: 401 }
      );
    }

    await iniciarSessao(usuario.id, manterConectado === true);

    return Response.json({
      mensagem: "Login realizado com sucesso!",
      usuario,
      redirecionarPara: rotaInicialPorPerfil(usuario.perfil),
    });
  } catch (erro) {
    if (erro instanceof ContaDesativadaError) {
      return Response.json(
        {
          titulo: "Conta desativada",
          mensagem: "Esta conta foi desativada. Entre em contato com a administração.",
        },
        { status: 403 }
      );
    }

    console.error("Erro ao autenticar usuário:", erro);

    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Ocorreu um erro inesperado. Tente novamente mais tarde.",
      },
      { status: 500 }
    );
  }
}