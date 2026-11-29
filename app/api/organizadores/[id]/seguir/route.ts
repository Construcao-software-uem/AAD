import { verificarAcesso } from "@/lib/sessao";
import { lerId } from "@/lib/rotas";
import {
  ErroSeguidor,
  seguirOrganizador,
  deixarDeSeguirOrganizador,
} from "@/services/seguidores";

type Contexto = { params: Promise<{ id: string }> };

function respostaPerfilInvalido() {
  return Response.json(
    { titulo: "Dados inválidos", mensagem: "O identificador do perfil é inválido." },
    { status: 400 }
  );
}

function responderErroSeguidor(erro: unknown, contexto: string) {
  if (erro instanceof ErroSeguidor) {
    return Response.json(
      {
        titulo: "Não foi possível concluir a ação",
        mensagem: erro.message,
        codigo: erro.codigo,
      },
      { status: erro.codigo === "PERFIL_NAO_ENCONTRADO" ? 404 : 409 }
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

// Seguir: não depende de aprovação do perfil seguido (H020).
export async function POST(_request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);

  if (!acesso.ok) {
    return acesso.resposta;
  }

  const organizadorId = lerId((await params).id);

  if (organizadorId === null) {
    return respostaPerfilInvalido();
  }

  try {
    const resultado = await seguirOrganizador(acesso.usuario.id, organizadorId);

    return Response.json(
      {
        titulo: "Perfil seguido",
        mensagem: `Agora você acompanha ${resultado.organizadorNome}.`,
        seguindo: resultado.seguindo,
      },
      { status: 201 }
    );
  } catch (erro) {
    return responderErroSeguidor(erro, "seguir perfil");
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);

  if (!acesso.ok) {
    return acesso.resposta;
  }

  const organizadorId = lerId((await params).id);

  if (organizadorId === null) {
    return respostaPerfilInvalido();
  }

  try {
    const resultado = await deixarDeSeguirOrganizador(
      acesso.usuario.id,
      organizadorId
    );

    return Response.json({
      titulo: "Deixou de seguir",
      mensagem: "Você não acompanha mais este perfil.",
      seguindo: resultado.seguindo,
    });
  } catch (erro) {
    return responderErroSeguidor(erro, "deixar de seguir perfil");
  }
}
