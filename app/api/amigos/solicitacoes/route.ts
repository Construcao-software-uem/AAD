import { lerId } from "@/lib/rotas";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { enviarSolicitacao, listarSolicitacoes } from "@/services/amizades";
import { notificarSolicitacaoAmigo } from "@/services/notificacoes";
import { pool } from "@/lib/db";

export async function GET() {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  try {
    return Response.json(await listarSolicitacoes(acesso.usuario.id));
  } catch (erro) {
    return responderErro(erro, "listar solicitações de amizade");
  }
}

export async function POST(request: Request) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  const corpo = await request.json().catch(() => null);
  const usuarioId = typeof corpo?.usuarioId === "number" ? lerId(String(corpo.usuarioId)) : null;
  if (usuarioId === null) return corpoInvalido("Informe o usuário que receberá a solicitação.");

  const cliente = await pool.connect();

  try {
    const mensagem = await enviarSolicitacao(acesso.usuario.id, usuarioId);
    await notificarSolicitacaoAmigo(
      cliente,
      { id: usuarioId },
      { id: acesso.usuario.id, nome: acesso.usuario.nome }
    )

    cliente.release();

    return Response.json({ mensagem }, { status: 201 });
  } catch (erro) {
    return responderErro(erro, "enviar solicitação de amizade");
  }
}
