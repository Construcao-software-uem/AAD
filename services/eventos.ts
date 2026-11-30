import type { PoolClient } from "pg"
import { consultar, pool } from "@/lib/db";
import { ACENTOS_COMBINANTES, separarTermosBusca } from "@/lib/filtros-eventos";
import type { EventoDoOrganizador } from "@/types/evento";
import { CATEGORIAS_EVENTO } from "@/lib/categorias-evento";
import { removerCapa, salvarCapa, validarCapa } from "@/lib/capas";
import { encerrarListaEspera, listarInscritosConfirmados, promoverFilaDoEvento } from "@/services/inscricoes";
import {
  notificarAlteracaoAosInscritos,
  notificarCancelamentoAListaEspera,
  notificarCancelamentoAosInscritos,
  notificarDecisaoModeracao,
} from "@/services/notificacoes";
import {
  erroInteresses,
  interessesExistem,
  substituirInteressesDoEvento,
  validarIdsInteresses,
} from "@/services/interesses";
import {
  dataAtualEvento,
  dataHoraValida,
  DESCRICAO_MAXIMA,
  DESCRICAO_MINIMA,
  FUSO_HORARIO_EVENTOS,
  MAX_TEMAS,
  MESES_DE_DURACAO,
  MESES_PARA_INICIO,
  somarMeses,
} from "@/lib/limites-evento";
import type { EventoGerenciavel, EventoGestao } from "@/types/evento";
import type { ErroCampo, PerfilUsuario } from "@/types/usuario";
import type { EventoPublico } from "@/types/evento";

const CAMPOS_TEXTO = [
  { campo: "titulo", rotulo: "Nome", limite: 150 },
  { campo: "descricao", rotulo: "Descrição" },
  { campo: "local", rotulo: "Local", limite: 150 },
] as const;

const PREFIXO_CAPA = "/api/eventos/capas/";

// Quem está pedindo a ação (vem da sessão).
type Gestor = { id: number; perfil: PerfilUsuario };

type DadosEvento = {
  titulo: string;
  descricao: string;
  local: string;
  categoria: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  capacidadeMaxima: number;
  interesses: number[];
};

type ResultadoValidacao =
  | { tipo: "invalido"; campos: ErroCampo[] }
  | { tipo: "valido"; valores: DadosEvento };

function validarDadosEvento(
  dados: Record<string, unknown>,
  inicioAtual?: string
): ResultadoValidacao {
  const campos: ErroCampo[] = [];
  const textos = CAMPOS_TEXTO.map((definicao) => {
    const { campo, rotulo } = definicao;
    const valor = dados[campo];
    const texto = typeof valor === "string" ? valor.trim() : "";

    if (!texto || texto.includes("\0")) {
      campos.push({ campo, mensagem: `${rotulo} deve ser preenchido corretamente.` });
    } else if (campo === "descricao") {
      const tamanho = texto.replace(/\r\n/g, "\n").length;
      if (tamanho < DESCRICAO_MINIMA || tamanho > DESCRICAO_MAXIMA) {
        campos.push({
          campo,
          mensagem: `A descrição deve ter de ${DESCRICAO_MINIMA} a ${DESCRICAO_MAXIMA.toLocaleString("pt-BR")} caracteres.`,
        });
      }
    } else if ("limite" in definicao && [...texto].length > definicao.limite) {
      campos.push({ campo, mensagem: `${rotulo}: máximo de ${definicao.limite} caracteres.` });
    }

    return texto;
  });

  const { dataHoraInicio, dataHoraFim, capacidadeMaxima } = dados;
  const categoria = typeof dados.categoria === "string" ? dados.categoria.trim() : "";
  if (!CATEGORIAS_EVENTO.includes(categoria)) {
    campos.push({ campo: "categoria", mensagem: "Selecione uma categoria da lista." });
  }
  const inicioValido = dataHoraValida(dataHoraInicio);
  const fimValido = dataHoraValida(dataHoraFim);
  const hoje = dataAtualEvento();
  const inicioMinimo = `${hoje}T00:00`;
  const inicioMaximo = somarMeses(`${hoje}T23:59`, MESES_PARA_INICIO);
  const inicioInalterado = inicioAtual !== undefined && dataHoraInicio === inicioAtual;

  if (!inicioValido) {
    campos.push({ campo: "dataHoraInicio", mensagem: "Informe uma data e horário de início válidos." });
  } else if (!inicioInalterado && (dataHoraInicio < inicioMinimo || dataHoraInicio > inicioMaximo)) {
    campos.push({ campo: "dataHoraInicio", mensagem: `O início deve ser entre hoje e os próximos ${MESES_PARA_INICIO} meses.` });
  }
  if (!fimValido) {
    campos.push({ campo: "dataHoraFim", mensagem: "Informe uma data e horário de término válidos." });
  } else if (inicioValido) {
    if (dataHoraFim <= dataHoraInicio) {
      campos.push({ campo: "dataHoraFim", mensagem: "O término deve ser posterior ao início." });
    } else if (dataHoraInicio <= inicioMaximo && dataHoraFim > somarMeses(dataHoraInicio, MESES_DE_DURACAO)) {
      campos.push({ campo: "dataHoraFim", mensagem: `O evento deve durar no máximo ${MESES_DE_DURACAO} meses.` });
    }
  }

  if (typeof capacidadeMaxima !== "number" || !Number.isInteger(capacidadeMaxima) ||
    capacidadeMaxima < 1 || capacidadeMaxima > 2_147_483_647) {
    campos.push({ campo: "capacidadeMaxima", mensagem: "Informe um número inteiro de vagas entre 1 e 2.147.483.647." });
  }

  const interesses = Array.isArray(dados.interesses) ? dados.interesses : [];
  if (interesses.length === 0 || interesses.length > MAX_TEMAS) {
    campos.push({ campo: "interesses", mensagem: `Selecione de 1 a ${MAX_TEMAS} temas.` });
  } else if (new Set(interesses).size !== interesses.length) {
    campos.push({ campo: "interesses", mensagem: "Selecione temas distintos." });
  } else {
    const erro = validarIdsInteresses(interesses);
    if (erro) campos.push(erro);
  }

  if (campos.length > 0 || !inicioValido || !fimValido || typeof capacidadeMaxima !== "number") {
    return { tipo: "invalido", campos };
  }

  const [titulo = "", descricao = "", local = ""] = textos;
  return {
    tipo: "valido",
    valores: { titulo, descricao, local, categoria, dataHoraInicio, dataHoraFim, capacidadeMaxima, interesses },
  };
}

function enviouArquivo(valor: unknown): boolean {
  return valor instanceof File && valor.size > 0;
}

type EventoCriado = { id: number; status: "pendente" };

type ResultadoCriacao =
  | { tipo: "invalido"; campos: ErroCampo[] }
  | { tipo: "acesso-negado" }
  | { tipo: "duplicado" }
  | { tipo: "criado"; evento: EventoCriado };

export async function criarEvento(
  dados: Record<string, unknown>,
  organizadorId: number
): Promise<ResultadoCriacao> {
  const validacao = validarDadosEvento(dados);
  const campos: ErroCampo[] = validacao.tipo === "invalido" ? [...validacao.campos] : [];

  const capa = await validarCapa(dados.imagemCapa);
  if (capa.erro) campos.push({ campo: "imagemCapa", mensagem: capa.erro });
  if (validacao.tipo === "invalido" || campos.length > 0 || capa.erro) {
    return { tipo: "invalido", campos };
  }

  const { titulo, descricao, local, categoria, dataHoraInicio, dataHoraFim, capacidadeMaxima, interesses } =
    validacao.valores;

  const cliente = await pool.connect();
  let nomeCapa: string | undefined;
  let evento: EventoCriado | undefined;
  try {
    await cliente.query("BEGIN ISOLATION LEVEL READ COMMITTED");
    // Serializa os cadastros do mesmo organizador até o fim da transação.
    const organizador = await cliente.query(
      `SELECT id FROM usuario
        WHERE id = $1 AND perfil = 'organizador' AND status = 'ativo'
        FOR NO KEY UPDATE`,
      [organizadorId]
    );
    if (!organizador.rowCount) return { tipo: "acesso-negado" };

    if (!(await interessesExistem(interesses, cliente))) {
      return { tipo: "invalido", campos: [erroInteresses()] };
    }

    const duplicado = await cliente.query(
      `SELECT 1 FROM evento
        WHERE organizador_id = $1 AND data_hora_inicio = $2
          AND lower(btrim(regexp_replace(titulo, '[[:space:]]+', ' ', 'g'))) =
              lower(btrim(regexp_replace($3, '[[:space:]]+', ' ', 'g')))
        LIMIT 1`,
      [organizadorId, dataHoraInicio, titulo]
    );
    if (duplicado.rowCount) return { tipo: "duplicado" };

    nomeCapa = await salvarCapa(capa);
    const { rows } = await cliente.query<EventoCriado>(
      `INSERT INTO evento
         (titulo, descricao, local, categoria, imagem_capa,
          data_hora_inicio, data_hora_fim, capacidade_maxima, organizador_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, status`,
      [titulo, descricao, local, categoria, `${PREFIXO_CAPA}${nomeCapa}`, dataHoraInicio, dataHoraFim, capacidadeMaxima, organizadorId]
    );
    await substituirInteressesDoEvento(cliente, rows[0].id, interesses);
    await cliente.query("COMMIT");
    evento = rows[0];
    return { tipo: "criado", evento };
  } finally {
    try {
      if (!evento) await cliente.query("ROLLBACK");
    } finally {
      cliente.release();
      if (!evento && nomeCapa) await removerCapa(nomeCapa);
    }
  }
}

const SQL_EVENTO = `
  SELECT id, titulo, descricao, local, categoria, imagem_capa, capacidade_maxima,
         to_char(data_hora_inicio, 'YYYY-MM-DD"T"HH24:MI') AS inicio,
         to_char(data_hora_fim, 'YYYY-MM-DD"T"HH24:MI') AS fim,
         status, organizador_id,
         ARRAY(SELECT ei.interesse_id FROM evento_interesse ei
                WHERE ei.evento_id = evento.id
                ORDER BY ei.interesse_id) AS interesses
    FROM evento
   WHERE id = $1`;

type BuscaEvento =
  | { tipo: "nao-encontrado" }
  | { tipo: "acesso-negado" }
  | { tipo: "ok"; evento: EventoGerenciavel };

function avaliarAcesso(evento: EventoGerenciavel | undefined, gestor: Gestor): BuscaEvento {
  if (!evento) return { tipo: "nao-encontrado" };

  const podeGerenciar =
    gestor.perfil === "administrador" ||
    (gestor.perfil === "organizador" && evento.organizador_id === gestor.id);

  return podeGerenciar ? { tipo: "ok", evento } : { tipo: "acesso-negado" };
}

async function buscarEventoTravado(cliente: PoolClient, id: number, gestor: Gestor) {
  const { rows } = await cliente.query<EventoGerenciavel>(`${SQL_EVENTO} FOR UPDATE`, [id]);
  return avaliarAcesso(rows[0], gestor);
}

export async function buscarEventoParaEdicao(id: number, gestor: Gestor) {
  const { rows } = await consultar<EventoGerenciavel>(SQL_EVENTO, [id]);
  return avaliarAcesso(rows[0], gestor);
}

async function removerArquivoDaCapa(caminho: string) {
  if (!caminho.startsWith(PREFIXO_CAPA)) return;
  await removerCapa(caminho.slice(PREFIXO_CAPA.length)).catch((erro) =>
    console.error("Erro ao remover arquivo de capa:", erro)
  );
}

type ResultadoEdicao =
  | { tipo: "nao-encontrado" }
  | { tipo: "acesso-negado" }
  | { tipo: "cancelado" }
  | { tipo: "invalido"; campos: ErroCampo[] }
  | { tipo: "sem-alteracao" }
  | { tipo: "duplicado" }
  | { tipo: "editado"; evento: { id: number; status: string } };

const normalizarQuebras = (texto: string) => texto.replace(/\r\n/g, "\n");

const ALTERACOES_RELEVANTES: {
  descricao: string;
  mudou: (atual: EventoGerenciavel, novo: DadosEvento) => boolean;
}[] = [
  {
    descricao: "data ou horário",
    mudou: (atual, novo) => novo.dataHoraInicio !== atual.inicio || novo.dataHoraFim !== atual.fim,
  },
  { descricao: "local", mudou: (atual, novo) => novo.local !== atual.local },
];

const descreverAlteracoesRelevantes = (atual: EventoGerenciavel, novo: DadosEvento) =>
  ALTERACOES_RELEVANTES.filter(({ mudou }) => mudou(atual, novo)).map(({ descricao }) => descricao);
const mesmosIds = (a: number[], b: number[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

export async function editarEvento(
  id: number,
  gestor: Gestor,
  dados: Record<string, unknown>
): Promise<ResultadoEdicao> {
  const cliente = await pool.connect();
  let nomeCapaNova: string | undefined;
  let confirmado = false;
  try {
    await cliente.query("BEGIN ISOLATION LEVEL READ COMMITTED");

    const busca = await buscarEventoTravado(cliente, id, gestor);
    if (busca.tipo !== "ok") return busca;
    const { evento } = busca;
    if (evento.status === "cancelado") return { tipo: "cancelado" };

    const validacao = validarDadosEvento(dados, evento.inicio);
    const campos: ErroCampo[] = validacao.tipo === "invalido" ? [...validacao.campos] : [];

    let capaNova: Parameters<typeof salvarCapa>[0] | undefined;
    if (enviouArquivo(dados.imagemCapa)) {
      const capa = await validarCapa(dados.imagemCapa);
      if (capa.erro) campos.push({ campo: "imagemCapa", mensagem: capa.erro });
      else capaNova = capa;
    }
    if (validacao.tipo === "invalido" || campos.length > 0) {
      return { tipo: "invalido", campos };
    }

    const { valores } = validacao;
    const alterado =
      valores.titulo !== evento.titulo ||
      normalizarQuebras(valores.descricao) !== normalizarQuebras(evento.descricao) ||
      valores.local !== evento.local ||
      valores.categoria !== evento.categoria ||
      valores.dataHoraInicio !== evento.inicio ||
      valores.dataHoraFim !== evento.fim ||
      valores.capacidadeMaxima !== evento.capacidade_maxima ||
      !mesmosIds(valores.interesses, evento.interesses) ||
      capaNova !== undefined;
    if (!alterado) return { tipo: "sem-alteracao" };

    const duplicado = await cliente.query(
      `SELECT 1 FROM evento
        WHERE organizador_id = $1 AND data_hora_inicio = $2 AND id <> $4
          AND lower(btrim(regexp_replace(titulo, '[[:space:]]+', ' ', 'g'))) =
              lower(btrim(regexp_replace($3, '[[:space:]]+', ' ', 'g')))
        LIMIT 1`,
      [evento.organizador_id, valores.dataHoraInicio, valores.titulo, id]
    );
    if (duplicado.rowCount) return { tipo: "duplicado" };

    if (!(await interessesExistem(valores.interesses, cliente))) {
      return { tipo: "invalido", campos: [erroInteresses()] };
    }

    let imagemCapa = evento.imagem_capa;
    if (capaNova) {
      nomeCapaNova = await salvarCapa(capaNova);
      imagemCapa = `${PREFIXO_CAPA}${nomeCapaNova}`;
    }

    const status = gestor.perfil === "administrador" ? evento.status : "pendente";
    const { rows } = await cliente.query<{ id: number; status: string }>(
      `UPDATE evento
          SET titulo = $1, descricao = $2, local = $3, categoria = $4, imagem_capa = $5,
              data_hora_inicio = $6, data_hora_fim = $7, capacidade_maxima = $8, status = $9
        WHERE id = $10
        RETURNING id, status`,
      [
        valores.titulo, valores.descricao, valores.local, valores.categoria, imagemCapa,
        valores.dataHoraInicio, valores.dataHoraFim, valores.capacidadeMaxima, status, id,
      ]
    );

    const alteracoes = descreverAlteracoesRelevantes(evento, valores);
    if (alteracoes.length > 0) {
      const inscritos = await listarInscritosConfirmados(cliente, id);
      await notificarAlteracaoAosInscritos(cliente, { id, titulo: valores.titulo }, inscritos, alteracoes);
    }
    // H018: capacidade maior = vagas novas; quem está na lista de espera entra (só se o evento seguir aprovado).
    if (valores.capacidadeMaxima > evento.capacidade_maxima) {
      await promoverFilaDoEvento(cliente, id);
    }
    await substituirInteressesDoEvento(cliente, id, valores.interesses);
    await cliente.query("COMMIT");
    confirmado = true;

    if (capaNova) await removerArquivoDaCapa(evento.imagem_capa);
    return { tipo: "editado", evento: rows[0] };
  } finally {
    try {
      if (!confirmado) await cliente.query("ROLLBACK");
    } finally {
      cliente.release();
      if (!confirmado && nomeCapaNova) await removerCapa(nomeCapaNova);
    }
  }
}

type ResultadoExclusao =
  | { tipo: "nao-encontrado" }
  | { tipo: "acesso-negado" }
  | { tipo: "com-inscritos" }
  | { tipo: "excluido" };

export async function excluirEvento(id: number, gestor: Gestor): Promise<ResultadoExclusao> {
  const cliente = await pool.connect();
  let confirmado = false;
  try {
    await cliente.query("BEGIN ISOLATION LEVEL READ COMMITTED");

    const busca = await buscarEventoTravado(cliente, id, gestor);
    if (busca.tipo !== "ok") return busca;

    const inscritos = await cliente.query(
      "SELECT 1 FROM inscricao WHERE evento_id = $1 AND status = 'confirmada' LIMIT 1",
      [id]
    );
    if (inscritos.rowCount) return { tipo: "com-inscritos" };

    await cliente.query("DELETE FROM evento WHERE id = $1", [id]);

    const { evento } = busca;
    if (evento.organizador_id !== gestor.id) {
      await notificarDecisaoModeracao(
        cliente,
        { id, titulo: evento.titulo, organizadorId: evento.organizador_id },
        "excluido",
        null
      );
    }
    await cliente.query("COMMIT");
    confirmado = true;

    await removerArquivoDaCapa(busca.evento.imagem_capa);
    return { tipo: "excluido" };
  } finally {
    try {
      if (!confirmado) await cliente.query("ROLLBACK");
    } finally {
      cliente.release();
    }
  }
}

type ResultadoCancelamento =
  | { tipo: "nao-encontrado" }
  | { tipo: "acesso-negado" }
  | { tipo: "ja-cancelado" }
  | { tipo: "cancelado" };

export async function cancelarEvento(id: number, gestor: Gestor): Promise<ResultadoCancelamento> {
  const cliente = await pool.connect();
  let confirmado = false;
  try {
    await cliente.query("BEGIN ISOLATION LEVEL READ COMMITTED");

    const busca = await buscarEventoTravado(cliente, id, gestor);
    if (busca.tipo !== "ok") return busca;
    if (busca.evento.status === "cancelado") return { tipo: "ja-cancelado" };

    await cliente.query("UPDATE evento SET status = 'cancelado' WHERE id = $1", [id]);
    const inscritos = await listarInscritosConfirmados(cliente, id);
    await notificarCancelamentoAosInscritos(cliente, busca.evento, inscritos);
    await notificarCancelamentoAListaEspera(cliente, busca.evento, await encerrarListaEspera(cliente, id));
    await cliente.query("COMMIT");
    confirmado = true;

    return { tipo: "cancelado" };
  } finally {
    try {
      if (!confirmado) await cliente.query("ROLLBACK");
    } finally {
      cliente.release();
    }
  }
}

export async function listarEventosParaGestao(gestor: Gestor) {
  const { rows } = await consultar<EventoGestao>(
    `SELECT e.id, e.titulo, e.descricao, e.local, e.categoria,
            to_char(e.data_hora_inicio, 'YYYY-MM-DD"T"HH24:MI') AS inicio,
            to_char(e.data_hora_fim, 'YYYY-MM-DD"T"HH24:MI:SS') AS fim,
            e.status, e.motivo_rejeicao, e.capacidade_maxima, e.organizador_id,
            ${NOME_ORGANIZADOR} AS organizador_nome,
            u.nome AS organizador_responsavel,
            (SELECT COUNT(*)::int FROM inscricao i
              WHERE i.evento_id = e.id AND i.status = 'confirmada') AS inscritos
       FROM evento e
       JOIN usuario u ON u.id = e.organizador_id
      WHERE ($1::boolean OR e.organizador_id = $2)
      ORDER BY e.data_hora_inicio DESC, e.id DESC`,
    [gestor.perfil === "administrador", gestor.id]
  );

  return rows;
}

export async function listarEventosDoOrganizador(
  organizadorId: number
): Promise<EventoDoOrganizador[]> {
  const { rows } = await consultar<EventoDoOrganizador>(
    `SELECT id, titulo, local, categoria, status,
            data_hora_inicio AS "dataHoraInicio",
            motivo_rejeicao AS "motivoRejeicao"
       FROM evento
      WHERE organizador_id = $1
      ORDER BY criado_em DESC`,
    [organizadorId]
  );

  return rows;
}

export const NOME_ORGANIZADOR = "COALESCE(NULLIF(btrim(u.nome_entidade), ''), u.nome)";

export function condicaoBuscaEventos(parametro: number, incluirNomeOrganizador = false) {
  const nomeOrganizador = incluirNomeOrganizador ? ", u.nome" : "";
  return `NOT EXISTS (
    SELECT 1 FROM unnest($${parametro}::text[]) AS termos(termo)
    WHERE strpos(regexp_replace(normalize(lower(concat_ws(' ', e.titulo, e.descricao, e.local,
      e.categoria, ${NOME_ORGANIZADOR}${nomeOrganizador})), NFD), '${ACENTOS_COMBINANTES}', '', 'g'), termo) = 0
  )`;
}

export const CONSULTA_EVENTOS_PUBLICOS = `
  SELECT
    e.id,
    e.titulo,
    e.descricao,
    to_char(e.data_hora_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataHoraInicio",
    to_char(e.data_hora_fim, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataHoraFim",
    e.local,
    e.categoria,
    e.imagem_capa AS "imagemCapa",
    e.organizador_id AS "organizadorId",
    ${NOME_ORGANIZADOR} AS "nomeOrganizador"
  FROM evento e
  JOIN usuario u ON u.id = e.organizador_id
  WHERE e.status = $1
`;

type FiltrosEventosPublicos = {
  categoria?: string | null;
  organizador?: string | null;
  de?: string | null;
  ate?: string | null;
  situacao?: string | null;
};

export async function listarEventosPublicos(
  busca = "",
  { categoria = null, organizador = null, de = null, ate = null, situacao = null }: FiltrosEventosPublicos = {}
): Promise<EventoPublico[]> {
  const agora = `(CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')`;
  const termos = separarTermosBusca(busca);
  const { rows } = await pool.query<EventoPublico>(
    `${CONSULTA_EVENTOS_PUBLICOS}
     AND ${condicaoBuscaEventos(2)}
     AND ($3::text IS NULL OR e.categoria = $3)
     AND ($4::text IS NULL OR ${NOME_ORGANIZADOR} = $4)
     AND ($5::date IS NULL OR e.data_hora_fim > $5::date)
     AND ($6::date IS NULL OR e.data_hora_inicio < $6::date + 1)
     AND CASE $7::text
       WHEN 'proximos' THEN e.data_hora_inicio > ${agora}
       WHEN 'em-andamento' THEN e.data_hora_inicio <= ${agora} AND e.data_hora_fim > ${agora}
       WHEN 'encerrados' THEN e.data_hora_fim <= ${agora}
       ELSE TRUE
     END
     ORDER BY e.criado_em DESC, e.id DESC`,
    ["aprovado", termos, categoria, organizador, de, ate, situacao]
  );

  return rows;
}

export const CONSULTA_EVENTOS_ELEGIVEIS = `${CONSULTA_EVENTOS_PUBLICOS}
     AND e.data_hora_fim > (CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')
     AND NOT EXISTS (
       SELECT 1 FROM inscricao i
       WHERE i.usuario_id = $2 AND i.evento_id = e.id AND i.status = 'confirmada'
     )`;

export async function listarEventosElegiveis(usuarioId: number): Promise<EventoPublico[]> {
  const { rows } = await consultar<EventoPublico>(
    `${CONSULTA_EVENTOS_ELEGIVEIS} ORDER BY e.data_hora_inicio ASC, e.id ASC`,
    ["aprovado", usuarioId]
  );
  return rows;
}

export async function buscarEventoPublicoPorId(
  id: number
): Promise<EventoPublico | null> {
  const { rows } = await pool.query<EventoPublico>(
    `${CONSULTA_EVENTOS_PUBLICOS} AND e.id = $2`,
    ["aprovado", id]
  );

  return rows[0] ?? null;
}

export async function listarEventosRelacionados(
  id: number,
  categoria: string
): Promise<EventoPublico[]> {
  const { rows } = await pool.query<EventoPublico>(
    `${CONSULTA_EVENTOS_PUBLICOS}
     AND e.categoria = $2
     AND e.id <> $3
     ORDER BY e.data_hora_inicio ASC
     LIMIT 5`,
    ["aprovado", categoria, id]
  );

  return rows;
}

export async function buscarEventoCanceladoDoUsuarioPorId(
  eventoId: number,
  usuarioId: number
): Promise<EventoPublico | null> {
  const { rows } = await pool.query<EventoPublico>(
    `${CONSULTA_EVENTOS_PUBLICOS}
     AND e.id = $2
     AND (
       EXISTS (SELECT 1 FROM favorito f WHERE f.evento_id = e.id AND f.usuario_id = $3)
       OR EXISTS (SELECT 1 FROM inscricao i WHERE i.evento_id = e.id AND i.usuario_id = $3)
     )`,
    ["cancelado", eventoId, usuarioId]
  );

  return rows[0] ?? null;
}

export async function registrarVisualizacaoEvento(
  eventoId: number
): Promise<void> {
  await consultar(
    `UPDATE evento
     SET total_visualizacoes = total_visualizacoes + 1
     WHERE id = $1
     AND status = 'aprovado'`,
    [eventoId]
  );
}
