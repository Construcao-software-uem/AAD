import type { PoolClient } from "pg";
import { consultar, transacao } from "@/lib/db";
import { FUSO_HORARIO_EVENTOS } from "@/lib/limites-evento";
import type { StatusEvento } from "@/types/evento";
import { notificarInscricaoEfetivada } from "@/services/notificacoes";
import type {
  DisponibilidadeInscricao,
  EntradaListaEsperaDoUsuario,
  InscricaoDoUsuario,
} from "@/types/inscricao";

export async function obterDisponibilidadeInscricao(
  eventoId: number,
  usuarioId: number | null = null
): Promise<DisponibilidadeInscricao | null> {
  const { rows } = await consultar<DisponibilidadeInscricao>(
    `SELECT
       e.id AS "eventoId",
       e.capacidade_maxima AS "capacidadeMaxima",
       GREATEST(
         e.capacidade_maxima - (
           SELECT COUNT(*)::int
           FROM inscricao i
           WHERE i.evento_id = e.id
             AND i.status = 'confirmada'
         ),
         0
       ) AS "vagasRestantes",
       e.status AS "statusEvento",
       iu.status AS "statusInscricao",
       CASE
         WHEN le.id IS NULL THEN NULL
         ELSE (
           SELECT COUNT(*)::int
           FROM lista_espera f
           WHERE f.evento_id = e.id
             AND f.status = 'ativa'
             AND f.id < le.id
         ) + 1
       END AS "posicaoListaEspera",
       (e.data_hora_fim <= (CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')) AS encerrado
     FROM evento e
     LEFT JOIN inscricao iu
       ON iu.evento_id = e.id
       AND iu.usuario_id = $2
     LEFT JOIN lista_espera le
       ON le.evento_id = e.id
       AND le.usuario_id = $2
       AND le.status = 'ativa'
     WHERE e.id = $1`,
    [eventoId, usuarioId]
  );

  return rows[0] ?? null;
}

type CodigoErroInscricao =
  | "EVENTO_NAO_ENCONTRADO"
  | "EVENTO_INDISPONIVEL"
  | "EVENTO_ENCERRADO"
  | "JA_INSCRITO"
  | "SEM_VAGAS"
  | "VAGAS_DISPONIVEIS"
  | "JA_NA_LISTA_ESPERA"
  | "NAO_ESTA_NA_LISTA_ESPERA"
  | "INSCRICAO_NAO_CONFIRMADA";

export class ErroInscricao extends Error {
  constructor(
    public readonly codigo: CodigoErroInscricao,
    mensagem: string
  ) {
    super(mensagem);
    this.name = "ErroInscricao";
  }
}

export async function inscreverUsuario(
  usuarioId: number,
  eventoId: number
) {
  return transacao(async (cliente) => {
    const { rows: eventos } = await cliente.query<{
      capacidadeMaxima: number;
      status: StatusEvento;
      encerrado: boolean;
    }>(
      `SELECT
         capacidade_maxima AS "capacidadeMaxima",
         status,
         (data_hora_fim <= (CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')) AS encerrado
       FROM evento
       WHERE id = $1
       FOR UPDATE`,
      [eventoId]
    );

    const evento = eventos[0];

    if (!evento) {
      throw new ErroInscricao(
        "EVENTO_NAO_ENCONTRADO",
        "Evento não encontrado."
      );
    }

    if (evento.status !== "aprovado") {
      throw new ErroInscricao(
        "EVENTO_INDISPONIVEL",
        "Este evento não está disponível para inscrições."
      );
    }

    if (evento.encerrado) {
      throw new ErroInscricao(
        "EVENTO_ENCERRADO",
        "Este evento já foi encerrado."
      );
    }

    const inscricaoExistente = await cliente.query(
      `SELECT id FROM inscricao
    WHERE usuario_id = $1
    AND evento_id = $2
    AND status = 'confirmada'`,
      [usuarioId, eventoId]
    );

    if (inscricaoExistente.rowCount) {
      throw new ErroInscricao(
        "JA_INSCRITO",
        "Já existe uma inscrição neste evento."
      );
    }

    const { rows: contagem } = await cliente.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
       FROM inscricao
       WHERE evento_id = $1 AND status = 'confirmada'`,
      [eventoId]
    );

    const vagasRestantes =
      evento.capacidadeMaxima - contagem[0].total;

    if (vagasRestantes <= 0) {
      throw new ErroInscricao(
        "SEM_VAGAS",
        "O evento não possui vagas."
      );
    }

    const { rows } = await cliente.query<{ id: number }>(
      `INSERT INTO inscricao (usuario_id, evento_id)
   VALUES ($1, $2)
   ON CONFLICT (usuario_id, evento_id)
   DO UPDATE SET
     status = 'confirmada',
     data_inscricao = NOW(),
     presenca_confirmada = FALSE
   WHERE inscricao.status = 'cancelada'
   RETURNING id`,
      [usuarioId, eventoId]
    );

    if (rows.length === 0) {
      throw new ErroInscricao(
        "JA_INSCRITO",
        "Já existe uma inscrição neste evento."
      );
    }

    return {
      inscricaoId: rows[0].id,
      vagasRestantes: vagasRestantes - 1,
    };
  });
}

export async function listarIdsEventosInscritos(
  usuarioId: number
): Promise<number[]> {
  const { rows } = await consultar<{ evento_id: number }>(
    `SELECT evento_id
         FROM inscricao
         WHERE usuario_id = $1
         AND status = 'confirmada'`,
    [usuarioId]
  );

  return rows.map((registro) => registro.evento_id);
}

export async function listarInscricoesDoUsuario(
  usuarioId: number
): Promise<InscricaoDoUsuario[]> {
  const { rows } = await consultar<InscricaoDoUsuario>(
    `SELECT
       i.id AS "inscricaoId",
       e.id AS "eventoId",
       e.titulo,
       to_char(e.data_hora_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataHoraInicio",
       to_char(e.data_hora_fim, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataHoraFim",
       e.local,
       i.status AS "statusInscricao",
       e.status AS "statusEvento",
       (e.data_hora_fim <= (CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')) AS encerrado
     FROM inscricao i
     JOIN evento e ON e.id = i.evento_id
     WHERE i.usuario_id = $1
     ORDER BY e.data_hora_inicio ASC`,
    [usuarioId]
  );

  return rows;
}

export async function cancelarInscricao(
  usuarioId: number,
  eventoId: number
) {
  return transacao(async (cliente) => {
    const { rows: eventos } = await cliente.query<{
      titulo: string;
      capacidadeMaxima: number;
      status: StatusEvento;
      encerrado: boolean;
    }>(
      `SELECT
         titulo,
         capacidade_maxima AS "capacidadeMaxima",
         status,
         (data_hora_fim <= (CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')) AS encerrado
       FROM evento
       WHERE id = $1
       FOR UPDATE`,
      [eventoId]
    );

    const evento = eventos[0];

    if (!evento) {
      throw new ErroInscricao(
        "EVENTO_NAO_ENCONTRADO",
        "Evento não encontrado."
      );
    }

    if (evento.status !== "aprovado") {
      throw new ErroInscricao(
        "EVENTO_INDISPONIVEL",
        "Este evento está indisponível."
      );
    }

    if (evento.encerrado) {
      throw new ErroInscricao(
        "EVENTO_ENCERRADO",
        "Este evento já foi encerrado."
      );
    }

    const { rowCount } = await cliente.query(
      `UPDATE inscricao
       SET status = 'cancelada'
       WHERE usuario_id = $1
         AND evento_id = $2
         AND status = 'confirmada'`,
      [usuarioId, eventoId]
    );

    if (!rowCount) {
      throw new ErroInscricao(
        "INSCRICAO_NAO_CONFIRMADA",
        "Não existe uma inscrição ativa neste evento."
      );
    }

    // H018: a vaga foi liberada; o lock do evento (FOR UPDATE) acima serializa
    // cancelamentos simultâneos, então a promoção roda na mesma transação.
    await promoverProximosDaFila(cliente, {
      id: eventoId,
      titulo: evento.titulo,
      capacidadeMaxima: evento.capacidadeMaxima,
    });
  });
}

export async function listarInscritosConfirmados(
    cliente: PoolClient,
    eventoId: number
): Promise<number[]> {
    const { rows } = await cliente.query<{ usuario_id: number }>(
        `SELECT usuario_id
         FROM inscricao
         WHERE evento_id = $1
         AND status = 'confirmada'`,
        [eventoId]
    );

    return rows.map((registro) => registro.usuario_id);
}

// ---------------------------------------------------------------------------
// H018 - Lista de espera
// ---------------------------------------------------------------------------

async function calcularPosicaoNaFila(
  cliente: PoolClient,
  eventoId: number,
  entradaId: number
): Promise<number> {
  const { rows } = await cliente.query<{ posicao: number }>(
    `SELECT COUNT(*)::int + 1 AS posicao
       FROM lista_espera
      WHERE evento_id = $1
        AND status = 'ativa'
        AND id < $2`,
    [eventoId, entradaId]
  );

  return rows[0].posicao;
}

export async function entrarNaListaEspera(
  usuarioId: number,
  eventoId: number
) {
  return transacao(async (cliente) => {
    // Mesmo lock da inscrição/cancelamento: impede que uma vaga seja liberada
    // entre a checagem de lotação e a entrada na fila.
    const { rows: eventos } = await cliente.query<{
      capacidadeMaxima: number;
      status: StatusEvento;
      encerrado: boolean;
    }>(
      `SELECT
         capacidade_maxima AS "capacidadeMaxima",
         status,
         (data_hora_fim <= (CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')) AS encerrado
       FROM evento
       WHERE id = $1
       FOR UPDATE`,
      [eventoId]
    );

    const evento = eventos[0];

    if (!evento) {
      throw new ErroInscricao("EVENTO_NAO_ENCONTRADO", "Evento não encontrado.");
    }

    if (evento.status !== "aprovado") {
      throw new ErroInscricao(
        "EVENTO_INDISPONIVEL",
        "Este evento não está disponível para inscrições."
      );
    }

    if (evento.encerrado) {
      throw new ErroInscricao("EVENTO_ENCERRADO", "Este evento já foi encerrado.");
    }

    const inscricaoExistente = await cliente.query(
      `SELECT 1 FROM inscricao
        WHERE usuario_id = $1
          AND evento_id = $2
          AND status = 'confirmada'`,
      [usuarioId, eventoId]
    );

    if (inscricaoExistente.rowCount) {
      throw new ErroInscricao(
        "JA_INSCRITO",
        "Você já está inscrito neste evento."
      );
    }

    const entradaExistente = await cliente.query(
      `SELECT 1 FROM lista_espera
        WHERE usuario_id = $1
          AND evento_id = $2
          AND status = 'ativa'`,
      [usuarioId, eventoId]
    );

    if (entradaExistente.rowCount) {
      throw new ErroInscricao(
        "JA_NA_LISTA_ESPERA",
        "Você já está na lista de espera deste evento."
      );
    }

    const { rows: contagem } = await cliente.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
         FROM inscricao
        WHERE evento_id = $1 AND status = 'confirmada'`,
      [eventoId]
    );

    if (evento.capacidadeMaxima - contagem[0].total > 0) {
      throw new ErroInscricao(
        "VAGAS_DISPONIVEIS",
        "Este evento ainda tem vagas. Faça sua inscrição normalmente."
      );
    }

    const { rows } = await cliente.query<{ id: number }>(
      `INSERT INTO lista_espera (usuario_id, evento_id)
       VALUES ($1, $2)
       RETURNING id`,
      [usuarioId, eventoId]
    );

    return {
      entradaId: rows[0].id,
      posicao: await calcularPosicaoNaFila(cliente, eventoId, rows[0].id),
    };
  });
}

export async function sairDaListaEspera(
  usuarioId: number,
  eventoId: number
): Promise<void> {
  const { rowCount } = await consultar(
    `UPDATE lista_espera
        SET status = 'desistiu'
      WHERE usuario_id = $1
        AND evento_id = $2
        AND status = 'ativa'`,
    [usuarioId, eventoId]
  );

  if (!rowCount) {
    throw new ErroInscricao(
      "NAO_ESTA_NA_LISTA_ESPERA",
      "Você não está na lista de espera deste evento."
    );
  }
}

export async function encerrarListaEspera(
  cliente: PoolClient,
  eventoId: number
): Promise<number[]> {
  const { rows } = await cliente.query<{ usuarioId: number }>(
    `UPDATE lista_espera
        SET status = 'encerrada'
      WHERE evento_id = $1 AND status = 'ativa'
      RETURNING usuario_id AS "usuarioId"`,
    [eventoId]
  );

  return rows.map(({ usuarioId }) => usuarioId);
}

export async function listarListaEsperaDoUsuario(
  usuarioId: number
): Promise<EntradaListaEsperaDoUsuario[]> {
  const { rows } = await consultar<EntradaListaEsperaDoUsuario>(
    `SELECT
       le.id AS "entradaId",
       e.id AS "eventoId",
       e.titulo,
       to_char(e.data_hora_inicio, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataHoraInicio",
       to_char(e.data_hora_fim, 'YYYY-MM-DD"T"HH24:MI:SS') AS "dataHoraFim",
       e.local,
       e.status AS "statusEvento",
       (e.data_hora_fim <= (CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')) AS encerrado,
       (
         SELECT COUNT(*)::int
         FROM lista_espera f
         WHERE f.evento_id = le.evento_id
           AND f.status = 'ativa'
           AND f.id < le.id
       ) + 1 AS posicao
     FROM lista_espera le
     JOIN evento e ON e.id = le.evento_id
     WHERE le.usuario_id = $1
       AND le.status = 'ativa'
     ORDER BY e.data_hora_inicio ASC`,
    [usuarioId]
  );

  return rows;
}

// Usada quando as vagas aumentam sem cancelamento (ex.: edição da capacidade).
// Só promove se o evento estiver aprovado e não encerrado, e deve rodar dentro
// de uma transação que já tenha o lock da linha do evento.
export async function promoverFilaDoEvento(
  cliente: PoolClient,
  eventoId: number
): Promise<number[]> {
  const { rows } = await cliente.query<{
    titulo: string;
    capacidadeMaxima: number;
    status: StatusEvento;
    encerrado: boolean;
  }>(
    `SELECT
       titulo,
       capacidade_maxima AS "capacidadeMaxima",
       status,
       (data_hora_fim <= (CURRENT_TIMESTAMP AT TIME ZONE '${FUSO_HORARIO_EVENTOS}')) AS encerrado
     FROM evento
     WHERE id = $1`,
    [eventoId]
  );

  const evento = rows[0];

  if (!evento || evento.status !== "aprovado" || evento.encerrado) {
    return [];
  }

  return promoverProximosDaFila(cliente, {
    id: eventoId,
    titulo: evento.titulo,
    capacidadeMaxima: evento.capacidadeMaxima,
  });
}

// Preenche as vagas livres do evento com o(s) primeiro(s) elegível(is) da fila.
// Deve rodar dentro da transação que já tem o lock da linha do evento.
async function promoverProximosDaFila(
  cliente: PoolClient,
  evento: { id: number; titulo: string; capacidadeMaxima: number }
): Promise<number[]> {
  const { rows: contagem } = await cliente.query<{ total: number }>(
    `SELECT COUNT(*)::int AS total
       FROM inscricao
      WHERE evento_id = $1 AND status = 'confirmada'`,
    [evento.id]
  );

  let vagas = evento.capacidadeMaxima - contagem[0].total;
  const contemplados: number[] = [];

  while (vagas > 0) {
    // Elegível = próximo da fila (ordem de entrada) com a conta ativa.
    const { rows: fila } = await cliente.query<{ id: number; usuarioId: number }>(
      `SELECT le.id, le.usuario_id AS "usuarioId"
         FROM lista_espera le
         JOIN usuario u ON u.id = le.usuario_id
        WHERE le.evento_id = $1
          AND le.status = 'ativa'
          AND u.status = 'ativo'
        ORDER BY le.id
        LIMIT 1
        FOR UPDATE OF le`,
      [evento.id]
    );

    const proximo = fila[0];

    if (!proximo) break;

    const { rows } = await cliente.query<{ id: number }>(
      `INSERT INTO inscricao (usuario_id, evento_id)
       VALUES ($1, $2)
       ON CONFLICT (usuario_id, evento_id)
       DO UPDATE SET
         status = 'confirmada',
         data_inscricao = NOW(),
         presenca_confirmada = FALSE
       WHERE inscricao.status = 'cancelada'
       RETURNING id`,
      [proximo.usuarioId, evento.id]
    );

    if (rows.length === 0) {
      // O usuário já tinha inscrição confirmada: a entrada da fila não vale mais
      // e a vaga continua livre para o próximo.
      await cliente.query(
        `UPDATE lista_espera SET status = 'desistiu' WHERE id = $1`,
        [proximo.id]
      );
      continue;
    }

    await cliente.query(
      `UPDATE lista_espera SET status = 'contemplada' WHERE id = $1`,
      [proximo.id]
    );

    contemplados.push(proximo.usuarioId);
    vagas -= 1;
  }

  if (contemplados.length > 0) {
    await notificarInscricaoEfetivada(
      cliente,
      { id: evento.id, titulo: evento.titulo },
      contemplados
    );
  }

  return contemplados;
}

export async function listarInscritos(
    cliente: PoolClient,
    eventoId: number
): Promise<number[]> {
    const { rows } = await cliente.query<{ usuario_id: number }>(
        `SELECT usuario_id
         FROM inscricao
         WHERE evento_id = $1
         AND status = 'confirmada'`,
        [eventoId]
    );

    return rows.map((registro) => registro.usuario_id);
}
