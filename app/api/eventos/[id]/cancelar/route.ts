import {
  lerIdEvento,
  respostaAcessoNegado,
  respostaErroInterno,
  respostaIdInvalido,
  respostaNaoEncontrado,
} from "@/lib/api-eventos";
import { verificarAcesso } from "@/lib/sessao";
import { cancelarEvento } from "@/services/eventos";

type Contexto = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Contexto) {
  try {
    const acesso = await verificarAcesso(["organizador", "administrador"]);
    if (!acesso.ok) return acesso.resposta;

    const id = lerIdEvento((await params).id);
    if (id === null) return respostaIdInvalido();

    const resultado = await cancelarEvento(id, acesso.usuario);

    switch (resultado.tipo) {
      case "nao-encontrado":
        return respostaNaoEncontrado();
      case "acesso-negado":
        return respostaAcessoNegado();
      case "ja-cancelado":
        return Response.json(
          { titulo: "Evento já cancelado", mensagem: "Este evento já foi cancelado." },
          { status: 409 }
        );
      case "cancelado":
        return Response.json({ mensagem: "Evento cancelado com sucesso." });
    }
  } catch (erro) {
    return respostaErroInterno("Erro ao cancelar evento:", erro);
  }
}