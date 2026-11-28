import type { PoolClient } from "pg";
import { consultar, transacao } from "@/lib/db";
import { FUSO_HORARIO_EVENTOS } from "@/lib/limites-evento";
import type { StatusEvento } from "@/types/evento";
import type {
  DisponibilidadeInscricao, InscricaoDoUsuario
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
       (e.data_hora_fim <= NOW()) AS encerrado
     FROM evento e
     LEFT JOIN inscricao iu
       ON iu.evento_id = e.id
       AND iu.usuario_id = $2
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
         (data_hora_fim <= NOW()) AS encerrado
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
      status: StatusEvento;
      encerrado: boolean;
    }>(
      `SELECT
         status,
         (data_hora_fim <= NOW()) AS encerrado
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
