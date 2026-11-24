import { verificarAcesso } from "@/lib/sessao";
import { lerId, respostaIdInvalido } from "@/lib/rotas";
import {
  favoritarEvento,
  desfavoritarEvento,
} from "@/services/favoritos";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const acesso = await verificarAcesso(["comum"]);

  if (!acesso.ok) return acesso.resposta;

  const eventoId = lerId((await params).id);

  if (eventoId === null) return respostaIdInvalido();

  try {
    const favoritado = await favoritarEvento(
      acesso.usuario.id,
      eventoId
    );

    if (!favoritado) {
      return Response.json(
        { mensagem: "Evento indisponível." },
        { status: 404 }
      );
    }

    return Response.json({
      mensagem: "Evento adicionado aos favoritos.",
      favoritado: true,
    });
  } catch (erro) {
    console.error("Erro ao favoritar evento:", erro);

    return Response.json(
      { mensagem: "Não foi possível favoritar o evento." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const acesso = await verificarAcesso(["comum"]);

  if (!acesso.ok) return acesso.resposta;

  const eventoId = lerId((await params).id);

  if (eventoId === null) return respostaIdInvalido();

  try {
    await desfavoritarEvento(acesso.usuario.id, eventoId);

    return Response.json({
      mensagem: "Evento removido dos favoritos.",
      favoritado: false,
    });
  } catch (erro) {
    console.error("Erro ao desfavoritar evento:", erro);

    return Response.json(
      { mensagem: "Não foi possível remover o favorito." },
      { status: 500 }
    );
  }
}