import { ErroValidacao } from "@/services/autenticacao";
import {
  EventoNaoEncontradoError,
  EventoNaoPendenteError,
} from "@/services/administracao";

// Converte o id da URL em número. Retorna null se não for um inteiro válido (cabe no INTEGER do Postgres).
export function lerId(valor: string): number | null {
  if (!/^\d+$/.test(valor)) return null;
  const id = Number(valor);
  return id > 0 && id <= 2147483647 ? id : null;
}

export function respostaIdInvalido() {
  return Response.json(
    { titulo: "Evento inválido", mensagem: "O identificador do evento é inválido." },
    { status: 400 }
  );
}

// Traduz os erros da moderação em respostas HTTP.
export function respostaErroModeracao(erro: unknown) {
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
  if (erro instanceof EventoNaoEncontradoError) {
    return Response.json(
      { titulo: "Evento não encontrado", mensagem: "Este evento não existe." },
      { status: 404 }
    );
  }
  if (erro instanceof EventoNaoPendenteError) {
    return Response.json(
      { titulo: "Evento já moderado", mensagem: "Este evento já foi aprovado ou rejeitado." },
      { status: 409 }
    );
  }

  console.error("Erro na moderação de evento:", erro);
  return Response.json(
    {
      titulo: "Erro interno",
      mensagem: "Ocorreu um erro inesperado. Tente novamente mais tarde.",
    },
    { status: 500 }
  );
}