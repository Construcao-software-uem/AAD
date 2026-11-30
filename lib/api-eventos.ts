export function lerIdEvento(valor: string): number | null {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function lerDadosEvento(formulario: FormData): Record<string, unknown> {
  const dados = Object.fromEntries(formulario);
  const capacidade = dados.capacidadeMaxima;

  return {
    ...dados,
    interesses: formulario.getAll("interesses").map(valor =>
      typeof valor === "string" && /^\d+$/.test(valor) ? Number(valor) : NaN
    ),
    capacidadeMaxima:
      typeof capacidade === "string" && /^\d+$/.test(capacidade) ? Number(capacidade) : NaN,
  };
}

export function respostaIdInvalido() {
  return Response.json(
    { titulo: "Dados inválidos", mensagem: "Identificador de evento inválido." },
    { status: 400 }
  );
}

export function respostaNaoEncontrado() {
  return Response.json(
    { titulo: "Evento não encontrado", mensagem: "Este evento não existe ou já foi excluído." },
    { status: 404 }
  );
}

export function respostaAcessoNegado() {
  return Response.json(
    { titulo: "Acesso negado", mensagem: "Você só pode gerenciar os eventos que criou." },
    { status: 403 }
  );
}

export function respostaErroInterno(contexto: string, erro: unknown) {
  console.error(contexto, erro);
  return Response.json(
    { titulo: "Erro interno", mensagem: "Ocorreu um erro inesperado. Tente novamente mais tarde." },
    { status: 500 }
  );
}
