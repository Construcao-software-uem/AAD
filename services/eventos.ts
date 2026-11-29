import { consultar, pool } from "@/lib/db";
import type { EventoDoOrganizador } from "@/types/evento";
import { CATEGORIAS_EVENTO } from "@/lib/categorias-evento";
import { removerCapa, salvarCapa, validarCapa } from "@/lib/capas";
import {
  dataAtualEvento,
  dataHoraValida,
  DESCRICAO_MAXIMA,
  DESCRICAO_MINIMA,
  MESES_DE_DURACAO,
  MESES_PARA_INICIO,
  somarMeses,
} from "@/lib/limites-evento";
import type { ErroCampo } from "@/types/usuario";
import type { EventoPublico } from "@/types/evento";

const CAMPOS_TEXTO = [
  { campo: "titulo", rotulo: "Nome", limite: 150 },
  { campo: "descricao", rotulo: "Descrição" },
  { campo: "local", rotulo: "Local", limite: 150 },
] as const;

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

  if (!inicioValido) {
    campos.push({ campo: "dataHoraInicio", mensagem: "Informe uma data e horário de início válidos." });
  } else if (dataHoraInicio < inicioMinimo || dataHoraInicio > inicioMaximo) {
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

  const capa = await validarCapa(dados.imagemCapa);
  if (capa.erro) campos.push({ campo: "imagemCapa", mensagem: capa.erro });
  if (campos.length > 0 || capa.erro) return { tipo: "invalido", campos };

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

    const [titulo] = textos;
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
      [...textos, categoria, `/api/eventos/capas/${nomeCapa}`, dataHoraInicio, dataHoraFim, capacidadeMaxima, organizadorId]
    );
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

const CONSULTA_EVENTOS_PUBLICOS = `
  SELECT
    e.id,
    e.titulo,
    e.descricao,
    to_char(e.data_hora_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataHoraInicio",
    to_char(e.data_hora_fim, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataHoraFim",
    e.local,
    e.categoria,
    e.imagem_capa AS "imagemCapa",
    COALESCE(NULLIF(btrim(u.nome_entidade), ''), u.nome) AS "nomeOrganizador"
  FROM evento e
  JOIN usuario u ON u.id = e.organizador_id
  WHERE e.status = $1
`;

export async function listarEventosPublicos(): Promise<EventoPublico[]> {
  const { rows } = await pool.query<EventoPublico>(
    `${CONSULTA_EVENTOS_PUBLICOS}
     ORDER BY e.criado_em DESC, e.id DESC`,
    ["aprovado"]
  );

  return rows;
}

export const CONSULTA_EVENTOS_ELEGIVEIS = `${CONSULTA_EVENTOS_PUBLICOS}
     AND e.data_hora_fim > NOW()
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
