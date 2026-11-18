import { verificarAcesso } from "@/lib/sessao";
import { rejeitarEvento } from "@/services/administracao";
import { lerId, respostaIdInvalido, respostaErroModeracao } from "@/lib/rotas";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const acesso = await verificarAcesso(["administrador"]);
  if (!acesso.ok) return acesso.resposta;

  const eventoId = lerId((await params).id);
  if (eventoId === null) return respostaIdInvalido();

  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return Response.json(
      { titulo: "JSON inválido", mensagem: "Não foi possível interpretar o corpo da requisição." },
      { status: 400 }
    );
  }

  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
    return Response.json(
      { titulo: "Dados inválidos", mensagem: "O corpo da requisição deve ser um objeto JSON." },
      { status: 400 }
    );
  }

  try {
    await rejeitarEvento(eventoId, acesso.usuario.id, (corpo as { motivo?: unknown }).motivo);
    return Response.json({ mensagem: "Evento rejeitado." });
  } catch (erro) {
    return respostaErroModeracao(erro);
  }
}