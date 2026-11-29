import { verificarAcesso } from "@/lib/sessao";
import { listarOrganizadoresSeguidos } from "@/services/seguidores";

// Lista os organizadores e professores que o usuário logado acompanha.
export async function GET() {
  const acesso = await verificarAcesso(["comum"]);

  if (!acesso.ok) {
    return acesso.resposta;
  }

  try {
    const organizadores = await listarOrganizadoresSeguidos(acesso.usuario.id);

    return Response.json({ organizadores });
  } catch (erro) {
    console.error("Erro ao listar perfis seguidos:", erro);

    return Response.json(
      {
        titulo: "Erro interno",
        mensagem: "Não foi possível carregar os perfis que você acompanha.",
      },
      { status: 500 }
    );
  }
}
