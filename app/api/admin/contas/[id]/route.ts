import { verificarAcesso } from "@/lib/sessao";
import { lerId } from "@/lib/rotas";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import {
  alterarStatusConta,
  excluirConta,
  PropriaContaError,
  ContaComVinculosError,
  ContaComEventoEmAndamentoError,
} from "@/services/contas";

function responderErroConta(erro: unknown) {
  if (
    erro instanceof PropriaContaError ||
    erro instanceof ContaComVinculosError ||
    erro instanceof ContaComEventoEmAndamentoError
  ) {
    return Response.json(
      { titulo: "Operação não permitida", mensagem: erro.message },
      { status: erro instanceof PropriaContaError ? 403 : 409 }
    );
  }
  return responderErro(erro, "gerenciar conta");
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const acesso = await verificarAcesso(["administrador"]);
  if (!acesso.ok) return acesso.resposta;

  const contaId = lerId((await params).id);
  if (contaId === null) return corpoInvalido("Identificador de conta inválido.");

  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return corpoInvalido("Não foi possível interpretar o corpo da requisição.");
  }

  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
    return corpoInvalido();
  }

  const { status } = corpo as { status?: unknown };
  if (status !== "ativo" && status !== "desativado") {
    return corpoInvalido("Informe um status válido para a conta.");
  }

  try {
    await alterarStatusConta(contaId, acesso.usuario.id, status);
    return Response.json({
      mensagem: status === "ativo" ? "Conta reativada com sucesso." : "Conta desativada com sucesso.",
    });
  } catch (erro) {
    return responderErroConta(erro);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const acesso = await verificarAcesso(["administrador"]);
  if (!acesso.ok) return acesso.resposta;

  const contaId = lerId((await params).id);
  if (contaId === null) return corpoInvalido("Identificador de conta inválido.");

  try {
    await excluirConta(contaId, acesso.usuario.id);
    return Response.json({ mensagem: "Conta excluída com sucesso." });
  } catch (erro) {
    return responderErroConta(erro);
  }
}
