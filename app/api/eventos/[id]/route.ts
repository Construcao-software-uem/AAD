import {
  lerDadosEvento,
  lerIdEvento,
  respostaAcessoNegado,
  respostaErroInterno,
  respostaIdInvalido,
  respostaNaoEncontrado,
} from "@/lib/api-eventos";
import { verificarAcesso } from "@/lib/sessao";
import { editarEvento, excluirEvento } from "@/services/eventos";

type Contexto = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Contexto) {
  try {
    const acesso = await verificarAcesso(["organizador", "administrador"]);
    if (!acesso.ok) return acesso.resposta;

    const id = lerIdEvento((await params).id);
    if (id === null) return respostaIdInvalido();

    const formulario = await request.formData().catch(() => null);
    if (!formulario) {
      return Response.json(
        { titulo: "Dados inválidos", mensagem: "Envie os dados do evento." },
        { status: 400 }
      );
    }

    const resultado = await editarEvento(id, acesso.usuario, lerDadosEvento(formulario));

    switch (resultado.tipo) {
      case "nao-encontrado":
        return respostaNaoEncontrado();
      case "acesso-negado":
        return respostaAcessoNegado();
      case "cancelado":
        return Response.json(
          { titulo: "Evento cancelado", mensagem: "Um evento cancelado não pode ser editado." },
          { status: 409 }
        );
      case "invalido":
        return Response.json(
          {
            titulo: "Não foi possível salvar o evento",
            mensagem: "Corrija os campos indicados e tente novamente.",
            campos: resultado.campos,
          },
          { status: 400 }
        );
      case "sem-alteracao":
        return Response.json(
          {
            titulo: "Nenhuma alteração",
            mensagem: "Nenhum campo foi alterado. Altere algum dado para salvar.",
          },
          { status: 422 }
        );
      case "duplicado":
        return Response.json(
          {
            titulo: "Evento duplicado",
            mensagem: "Você já cadastrou um evento com esse nome e horário de início.",
          },
          { status: 409 }
        );
      case "editado":
        return Response.json({
          mensagem:
            resultado.evento.status === "pendente"
              ? "Evento atualizado. Ele volta para a análise do administrador e só fica público depois de aprovado."
              : "Evento atualizado com sucesso.",
          evento: resultado.evento,
        });
    }
  } catch (erro) {
    return respostaErroInterno("Erro ao editar evento:", erro);
  }
}

export async function DELETE(_request: Request, { params }: Contexto) {
  try {
    const acesso = await verificarAcesso(["organizador", "administrador"]);
    if (!acesso.ok) return acesso.resposta;

    const id = lerIdEvento((await params).id);
    if (id === null) return respostaIdInvalido();

    const resultado = await excluirEvento(id, acesso.usuario);

    switch (resultado.tipo) {
      case "nao-encontrado":
        return respostaNaoEncontrado();
      case "acesso-negado":
        return respostaAcessoNegado();
      case "com-inscritos":
        return Response.json(
          {
            titulo: "Evento com inscritos",
            mensagem: "Este evento já tem inscritos e não pode ser excluído. Cancele o evento.",
          },
          { status: 409 }
        );
      case "excluido":
        return Response.json({ mensagem: "Evento excluído com sucesso." });
    }
  } catch (erro) {
    return respostaErroInterno("Erro ao excluir evento:", erro);
  }
}