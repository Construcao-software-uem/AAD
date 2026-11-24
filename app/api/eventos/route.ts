import { verificarAcesso } from "@/lib/sessao";
import { criarEvento, listarEventosPublicos } from "@/services/eventos";
import { respostaErroInterno } from "@/lib/api-eventos";
import { dataHoraValida, periodoInvertido, SITUACOES_EVENTOS } from "@/lib/limites-evento";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const busca = params.get("busca") ?? "";
  const categoria = params.get("categoria") || null;
  const organizador = params.get("organizador") || null;
  const de = params.get("de") || null;
  const ate = params.get("ate") || null;
  const situacao = params.get("situacao") || null;

  if (
    (de && !dataHoraValida(`${de}T00:00`)) ||
    (ate && !dataHoraValida(`${ate}T00:00`)) ||
    periodoInvertido(de, ate)
  ) {
    return Response.json({ mensagem: "Informe um período válido." }, { status: 400 });
  }

  if (situacao && !Object.hasOwn(SITUACOES_EVENTOS, situacao)) {
    return Response.json({ mensagem: "Informe uma situação válida." }, { status: 400 });
  }

  try {
    const eventos = await listarEventosPublicos(busca, { categoria, organizador, de, ate, situacao });
    return Response.json(eventos, { headers: { "Cache-Control": "no-store" } });
  } catch (erro) {
    return respostaErroInterno("Erro ao consultar eventos públicos:", erro);
  }
}

export async function POST(request: Request) {
  try {
    const acesso = await verificarAcesso(["organizador"]);
    if (!acesso.ok) return acesso.resposta;

    const formulario = await request.formData().catch(() => null);
    if (!formulario) {
      return Response.json(
        { titulo: "Dados inválidos", mensagem: "Envie os dados do evento com o arquivo da capa." },
        { status: 400 }
      );
    }

    const dados = Object.fromEntries(formulario);
    const capacidade = dados.capacidadeMaxima;
    const resultado = await criarEvento(
      {
        ...dados,
        capacidadeMaxima: typeof capacidade === "string" && /^\d+$/.test(capacidade)
          ? Number(capacidade)
          : NaN,
      },
      acesso.usuario.id
    );

    if (resultado.tipo === "invalido") {
      return Response.json(
        {
          titulo: "Erro de validação",
          mensagem: "Verifique os campos e tente novamente.",
          campos: resultado.campos,
        },
        { status: 400 }
      );
    }

    if (resultado.tipo === "acesso-negado") {
      return Response.json(
        { titulo: "Acesso negado", mensagem: "Apenas organizadores aprovados podem criar eventos." },
        { status: 403 }
      );
    }

    if (resultado.tipo === "duplicado") {
      return Response.json(
        { mensagem: "Você já cadastrou um evento com esse nome e horário de início." },
        { status: 409 }
      );
    }

    return Response.json(
      { mensagem: "Evento registrado com sucesso e aguardando aprovação.", evento: resultado.evento },
      { status: 201 }
    );
  } catch (erro) {
    console.error("Erro ao criar evento:", erro);
    return Response.json(
      { titulo: "Erro interno", mensagem: "Não foi possível registrar o evento. Tente novamente mais tarde." },
      { status: 500 }
    );
  }
}
