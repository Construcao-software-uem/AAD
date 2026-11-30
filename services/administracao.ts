import type { PoolClient } from "pg";
import { consultar, transacao } from "@/lib/db";
import { opcoesDosEventos, separarTermosBusca } from "@/lib/filtros-eventos";
import { condicaoBuscaEventos, NOME_ORGANIZADOR } from "@/services/eventos";
import { ErroValidacao } from "@/services/autenticacao";
import { encerrarListaEspera, listarInscritosConfirmados, promoverFilaDoEvento } from "@/services/inscricoes";
import { listarInteressadosNoEvento } from "@/services/interesses";
import { listarIdsSeguidoresDoOrganizador } from "@/services/seguidores";
import {
  notificarCancelamentoAListaEspera,
  notificarCancelamentoAosInscritos,
  notificarDecisaoModeracao,
  notificarEventoDeInteresse,
  notificarEventoDePerfilSeguido,
} from "@/services/notificacoes";
import type { EventoComOrganizador, StatusEvento } from "@/types/evento";


const LIMITE_MOTIVO = 500;

export class EventoNaoEncontradoError extends Error {
  constructor() {
    super("Evento não encontrado.");
    this.name = "EventoNaoEncontradoError";
  }
}
export class EventoNaoPendenteError extends Error {
  constructor() {
    super("Este evento já foi moderado.");
    this.name = "EventoNaoPendenteError";
  }
}

// Converte snake_case do banco para camelCase dos tipos.
const SELECT_EVENTO = `
  SELECT e.id, e.titulo, e.descricao,
         e.data_hora_inicio   AS "dataHoraInicio",
         e.data_hora_fim      AS "dataHoraFim",
         e.local, e.categoria,
         e.imagem_capa        AS "imagemCapa",
         e.capacidade_maxima  AS "capacidadeMaxima",
         e.status,
         e.motivo_rejeicao    AS "motivoRejeicao",
         e.organizador_id     AS "organizadorId",
         u.nome               AS "organizadorNome",
         u.email              AS "organizadorEmail"
    FROM evento e
    JOIN usuario u ON u.id = e.organizador_id`;

export async function listarEventosPendentes(): Promise<EventoComOrganizador[]> {
  const { rows } = await consultar<EventoComOrganizador>(
    `${SELECT_EVENTO}
      WHERE e.status = 'pendente'
      ORDER BY e.criado_em ASC`
  );
  return rows;
}

export async function buscarEventoPorId(
  eventoId: number
): Promise<EventoComOrganizador | null> {
  const { rows } = await consultar<EventoComOrganizador>(
    `${SELECT_EVENTO} WHERE e.id = $1`,
    [eventoId]
  );
  return rows[0] ?? null;
}

// Parte comum de aprovar e rejeitar. Deve rodar dentro de uma transação.
async function registrarDecisao(
  client: PoolClient,
  eventoId: number,
  administradorId: number,
  decisao: "aprovado" | "rejeitado",
  motivo: string | null
): Promise<void> {
  // O "AND status = 'pendente'" impede decidir duas vezes o mesmo evento
  // (por exemplo, dois admins clicando ao mesmo tempo).
  const atualizado = await client.query<{
    id: number;
    titulo: string;
    organizadorId: number;
    organizadorNome: string;
  }>(
    `UPDATE evento e
        SET status = $2, motivo_rejeicao = $3
       FROM usuario u
      WHERE e.id = $1 AND e.status = 'pendente' AND u.id = e.organizador_id
      RETURNING e.id, e.titulo, e.organizador_id AS "organizadorId", ${NOME_ORGANIZADOR} AS "organizadorNome"`,
    [eventoId, decisao, motivo]
  );

  const evento = atualizado.rows[0];
  if (!evento) {
    const existe = await client.query("SELECT 1 FROM evento WHERE id = $1", [eventoId]);
    if (existe.rowCount === 0) throw new EventoNaoEncontradoError();
    throw new EventoNaoPendenteError();
  }

  await client.query(
    `INSERT INTO log_moderacao (evento_id, evento_titulo, administrador_id, acao, motivo)
     VALUES ($1, $2, $3, $4, $5)`,
    [evento.id, evento.titulo, administradorId, decisao, motivo]
  );

  await notificarDecisaoModeracao(client, evento, decisao, motivo);

  if (decisao === "aprovado") {
    await promoverFilaDoEvento(client, evento.id);
    await notificarEventoDePerfilSeguido(client, evento, await listarIdsSeguidoresDoOrganizador(evento.organizadorId));
    await notificarEventoDeInteresse(client, evento, await listarInteressadosNoEvento(client, evento.id));
  }
}

export async function aprovarEvento(
  eventoId: number,
  administradorId: number
): Promise<void> {
  await transacao((client) =>
    registrarDecisao(client, eventoId, administradorId, "aprovado", null)
  );
}

export async function rejeitarEvento(
  eventoId: number,
  administradorId: number,
  motivo: unknown
): Promise<void> {
  const motivoLimpo = typeof motivo === "string" ? motivo.trim() : "";

  if (!motivoLimpo)
    throw new ErroValidacao([{ campo: "motivo", mensagem: "Informe o motivo da rejeição." }]);
  if (motivoLimpo.length > LIMITE_MOTIVO)
    throw new ErroValidacao([
      { campo: "motivo", mensagem: `O motivo deve ter no máximo ${LIMITE_MOTIVO} caracteres.` },
    ]);

  await transacao((client) =>
    registrarDecisao(client, eventoId, administradorId, "rejeitado", motivoLimpo)
  );
}

export type MetricasPlataforma = {
  eventosAtivos: number;
  totalUsuarios: number;
  eventosPendentes: number;
  organizadoresAprovados: number;
};

export async function obterMetricasPlataforma(): Promise<MetricasPlataforma> {
  const { rows } = await consultar<MetricasPlataforma>(
    `SELECT
       (SELECT COUNT(*) FROM evento  WHERE status = 'aprovado')::int  AS "eventosAtivos",
       (SELECT COUNT(*) FROM usuario WHERE status = 'ativo')::int     AS "totalUsuarios",
       (SELECT COUNT(*) FROM evento  WHERE status = 'pendente')::int  AS "eventosPendentes",
       (SELECT COUNT(*) FROM usuario WHERE perfil = 'organizador' AND status <> 'excluido')::int AS "organizadoresAprovados"`
  );
  return rows[0];
}

const STATUS_VALIDOS: StatusEvento[] = ["pendente", "aprovado", "rejeitado", "cancelado"];

export type FiltrosEventosAdmin = {
  status?: string;
  categoria?: string;
  busca?: string;
};

// Lista eventos de qualquer status. Cada filtro só entra na query se vier preenchido.
export async function listarTodosEventos(
  filtros: FiltrosEventosAdmin = {}
): Promise<EventoComOrganizador[]> {
  const condicoes: string[] = [];
  const params: unknown[] = [];

  if (filtros.status && STATUS_VALIDOS.includes(filtros.status as StatusEvento)) {
    params.push(filtros.status);
    condicoes.push(`e.status = $${params.length}`);
  }
  if (filtros.categoria) {
    params.push(filtros.categoria);
    condicoes.push(`e.categoria = $${params.length}`);
  }
  if (filtros.busca) {
    params.push(separarTermosBusca(filtros.busca));
    condicoes.push(condicaoBuscaEventos(params.length, true));
  }

  const where = condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "";
  const { rows } = await consultar<EventoComOrganizador>(
    `${SELECT_EVENTO} ${where} ORDER BY e.criado_em DESC`,
    params
  );
  return rows;
}

export async function listarOpcoesEventosAdmin() {
  const { rows } = await consultar<{ categoria: string; status: StatusEvento }>(
    "SELECT DISTINCT categoria, status FROM evento"
  );

  return {
    categorias: opcoesDosEventos(rows.map(({ categoria }) => categoria)),
    statusDisponiveis: STATUS_VALIDOS.filter((status) => rows.some((evento) => evento.status === status)),
  };
}

export type RegistroModeracao = {
  id: number;
  eventoId: number | null;
  eventoTitulo: string;
  administradorNome: string;
  acao: "aprovado" | "rejeitado" | "editado" | "excluido";
  motivo: string | null;
  criadoEm: Date;
};

// Histórico mais recente primeiro. Usa o título gravado no log, então
// continua legível mesmo se o evento for excluído depois.
export async function listarHistoricoModeracao(
  limite = 20
): Promise<RegistroModeracao[]> {
  const { rows } = await consultar<RegistroModeracao>(
    `SELECT l.id,
            l.evento_id      AS "eventoId",
            l.evento_titulo  AS "eventoTitulo",
            u.nome           AS "administradorNome",
            l.acao,
            l.motivo,
            l.criado_em      AS "criadoEm"
       FROM log_moderacao l
       JOIN usuario u ON u.id = l.administrador_id
      ORDER BY l.criado_em DESC, l.id DESC
      LIMIT $1`,
    [limite]
  );
  return rows;
}

// Intervenção do administrador: exclui o evento (qualquer status), exige
// justificativa, registra no log e notifica o organizador, tudo na mesma transação.
export async function excluirEvento(
  eventoId: number,
  administradorId: number,
  motivo: unknown
): Promise<void> {
  const motivoLimpo = typeof motivo === "string" ? motivo.trim() : "";

  if (!motivoLimpo)
    throw new ErroValidacao([{ campo: "motivo", mensagem: "Informe a justificativa da exclusão." }]);
  if (motivoLimpo.length > LIMITE_MOTIVO)
    throw new ErroValidacao([
      { campo: "motivo", mensagem: `A justificativa deve ter no máximo ${LIMITE_MOTIVO} caracteres.` },
    ]);

  await transacao(async (client) => {
    await client.query("SELECT 1 FROM evento WHERE id = $1 FOR UPDATE", [eventoId]);
    const inscritos = await listarInscritosConfirmados(client, eventoId);
    const listaEspera = await encerrarListaEspera(client, eventoId);
    const { rows } = await client.query<{
      id: number;
      titulo: string;
      organizadorId: number;
    }>(
      `DELETE FROM evento
        WHERE id = $1
        RETURNING id, titulo, organizador_id AS "organizadorId"`,
      [eventoId]
    );

    const evento = rows[0];
    if (!evento) throw new EventoNaoEncontradoError();

    await client.query(
      `INSERT INTO log_moderacao (evento_id, evento_titulo, administrador_id, acao, motivo)
       VALUES ($1, $2, $3, 'excluido', $4)`,
      [evento.id, evento.titulo, administradorId, motivoLimpo]
    );

    await notificarDecisaoModeracao(client, evento, "excluido", motivoLimpo);
    await notificarCancelamentoAosInscritos(client, evento, inscritos);
    await notificarCancelamentoAListaEspera(client, evento, listaEspera);
  });
}