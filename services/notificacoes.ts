import { after } from "next/server";
import type { PoolClient } from "pg";
import { consultar } from "@/lib/db";
import { enviarEmailNotificacao } from "@/lib/email";
import type {
  CanalEnvio,
  Notificacao,
  NovaNotificacao,
  OrigemNotificacao,
  StatusEnvio,
  TipoNotificacao,
  TipoNotificacaoConta,
  TipoOrigemNotificacao,
} from "@/types/notificacao";

const LIMITE_PADRAO_LISTAGEM = 20;
const LIMITE_ERRO_ENVIO = 500;

const TITULOS: Record<TipoNotificacao, string> = {
  evento_aprovado: "Evento aprovado",
  evento_rejeitado: "Evento rejeitado",
  evento_excluido: "Evento excluído",
  evento_cancelado: "Evento cancelado",
  evento_alterado: "Evento alterado",
  inscricao_efetivada: "Vaga liberada: inscrição confirmada",
  conta_aprovada: "Solicitação de organizador aprovada",
  conta_recusada: "Solicitação de organizador recusada",
  conta_desativada: "Conta desativada",
  conta_reativada: "Conta reativada",
  amigo_pendente: "Solicitação de amizade",
  amigo_aceito: "Solicitação de amizade aprovada",
  convite_evento: "Convite de evento",
};

const MENSAGENS_CONTA: Record<TipoNotificacaoConta, string> = {
  conta_aprovada: "Sua solicitação para ser organizador foi aprovada. Você já pode criar eventos.",
  conta_recusada: "Sua solicitação para ser organizador foi recusada.",
  conta_desativada: "Sua conta foi desativada pela administração.",
  conta_reativada: "Sua conta foi reativada. Você já pode acessar a plataforma novamente.",
};

type DecisaoModeracao = "aprovado" | "rejeitado" | "excluido";

const TIPO_POR_DECISAO: Record<DecisaoModeracao, TipoNotificacao> = {
  aprovado: "evento_aprovado",
  rejeitado: "evento_rejeitado",
  excluido: "evento_excluido",
};

type EventoNotificado = { id: number; titulo: string };

type LinhaNotificacao = {
  id: number;
  usuarioId: number;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string;
  origemTipo: TipoOrigemNotificacao;
  origemId: number;
  lidaEm: Date | null;
  criadoEm: Date;
};

async function criarNotificacoes(
  cliente: PoolClient,
  notificacoes: NovaNotificacao[]
): Promise<number[]> {
  if (notificacoes.length === 0) return [];

  const { rows } = await cliente.query<{ id: number }>(
    `INSERT INTO notificacao (usuario_id, tipo, titulo, mensagem, origem_tipo, origem_id)
     SELECT * FROM UNNEST($1::int[], $2::text[], $3::text[], $4::text[], $5::text[], $6::int[])
     RETURNING id`,
    [
      notificacoes.map((n) => n.usuarioId),
      notificacoes.map((n) => n.tipo),
      notificacoes.map((n) => n.titulo),
      notificacoes.map((n) => n.mensagem),
      notificacoes.map((n) => n.origem.tipo),
      notificacoes.map((n) => n.origem.id),
    ]
  );
  const ids = rows.map((linha) => linha.id);
  const envios = await registrarEnviosPendentes(cliente, ids, "email");
  after(() => entregarPorEmail(envios));
  return ids;
}

async function registrarEnviosPendentes(
  cliente: PoolClient,
  notificacaoIds: number[],
  canal: CanalEnvio
): Promise<number[]> {
  const { rows } = await cliente.query<{ id: number }>(
    `INSERT INTO notificacao_envio (notificacao_id, canal, status)
     SELECT UNNEST($1::int[]), $2, 'pendente'
     RETURNING id`,
    [notificacaoIds, canal]
  );
  return rows.map((linha) => linha.id);
}

async function entregarPorEmail(envioIds: number[]): Promise<void> {
  const { rows } = await consultar<{ envioId: number; titulo: string; mensagem: string; email: string }>(
    `SELECT e.id AS "envioId", n.titulo, n.mensagem, u.email
       FROM notificacao_envio e
       JOIN notificacao n ON n.id = e.notificacao_id
       JOIN usuario u ON u.id = n.usuario_id
      WHERE e.id = ANY($1::int[]) AND e.status = 'pendente'`,
    [envioIds]
  );

  await Promise.all(
    rows.map(async ({ envioId, titulo, mensagem, email }) => {
      try {
        await enviarEmailNotificacao(email, titulo, mensagem);
        await registrarResultadoEnvio(envioId, "enviado", null);
      } catch (erro) {
        const motivo = erro instanceof Error ? erro.message : String(erro);
        console.error("Falha ao enviar notificação por e-mail.", { envioId, motivo });
        await registrarResultadoEnvio(envioId, "falhou", motivo.slice(0, LIMITE_ERRO_ENVIO));
      }
    })
  );
}

async function registrarResultadoEnvio(
  envioId: number,
  status: Exclude<StatusEnvio, "pendente">,
  erro: string | null
): Promise<void> {
  await consultar(
    `UPDATE notificacao_envio
        SET status = $2, erro = $3, tentado_em = NOW()
      WHERE id = $1`,
    [envioId, status, erro]
  );
}

export async function listarNotificacoesDoUsuario(
  usuarioId: number,
  limite = LIMITE_PADRAO_LISTAGEM
): Promise<Notificacao[]> {
  const { rows } = await consultar<LinhaNotificacao>(
    `SELECT id,
            usuario_id  AS "usuarioId",
            tipo,
            titulo,
            mensagem,
            origem_tipo AS "origemTipo",
            origem_id   AS "origemId",
            lida_em     AS "lidaEm",
            criado_em   AS "criadoEm"
       FROM notificacao
      WHERE usuario_id = $1
      ORDER BY criado_em DESC, id DESC
      LIMIT $2`,
    [usuarioId, limite]
  );
  return rows.map(paraNotificacao);
}

export async function contarNotificacoesNaoLidas(usuarioId: number): Promise<number> {
  const { rows } = await consultar<{ total: number }>(
    `SELECT COUNT(*)::int AS total
       FROM notificacao
      WHERE usuario_id = $1 AND lida_em IS NULL`,
    [usuarioId]
  );
  return rows[0].total;
}

export async function marcarTodasComoLidas(usuarioId: number): Promise<void> {
  await consultar(
    `UPDATE notificacao
        SET lida_em = NOW()
      WHERE usuario_id = $1 AND lida_em IS NULL`,
    [usuarioId]
  );
}

const paraNotificacao = ({ origemTipo, origemId, ...linha }: LinhaNotificacao): Notificacao => ({
  ...linha,
  origem: { tipo: origemTipo, id: origemId },
});

export function notificarDecisaoModeracao(
  cliente: PoolClient,
  evento: EventoNotificado & { organizadorId: number },
  decisao: DecisaoModeracao,
  motivo: string | null
): Promise<number[]> {
  const mensagens: Record<DecisaoModeracao, string> = {
    aprovado: `Seu evento "${evento.titulo}" foi aprovado e já está público.`,
    rejeitado: `Seu evento "${evento.titulo}" foi rejeitado. Motivo: ${motivo}`,
    excluido: `Seu evento "${evento.titulo}" foi excluído pela administração.${motivo ? ` Justificativa: ${motivo}` : ""}`,
  };
  return notificar(
    cliente,
    [evento.organizadorId],
    TIPO_POR_DECISAO[decisao],
    mensagens[decisao],
    origemEvento(evento)
  );
}

export function notificarCancelamentoAosInscritos(
  cliente: PoolClient,
  evento: EventoNotificado,
  inscritos: number[]
): Promise<number[]> {
  return notificar(
    cliente,
    inscritos,
    "evento_cancelado",
    `O evento "${evento.titulo}", em que você estava inscrito, foi cancelado.`,
    origemEvento(evento)
  );
}

export function notificarAlteracaoAosInscritos(
  cliente: PoolClient,
  evento: EventoNotificado,
  inscritos: number[],
  alteracoes: string[]
): Promise<number[]> {
  return notificar(
    cliente,
    inscritos,
    "evento_alterado",
    `O evento "${evento.titulo}", em que você está inscrito, teve alteração de ${juntar(alteracoes)}.`,
    origemEvento(evento)
  );
}

export function notificarInscricaoEfetivada(
  cliente: PoolClient,
  evento: EventoNotificado,
  usuarioIds: number[]
): Promise<number[]> {
  return notificar(
    cliente,
    usuarioIds,
    "inscricao_efetivada",
    `Uma vaga foi liberada no evento "${evento.titulo}" e sua inscrição foi confirmada automaticamente pela lista de espera.`,
    origemEvento(evento)
  );
}

export function notificarSituacaoConta(
  cliente: PoolClient,
  usuarioId: number,
  tipo: TipoNotificacaoConta
): Promise<number[]> {
  return notificar(cliente, [usuarioId], tipo, MENSAGENS_CONTA[tipo], {
    tipo: "usuario",
    id: usuarioId,
  });
}

type UsuarioNotificado = { id: number; nome: string };

export function notificarSolicitacaoAmigo(
  cliente: PoolClient,
  destinatarioId: number,
  solicitante: UsuarioNotificado
): Promise<number[]> {
  return notificar(
    cliente,
    [destinatarioId],
    "amigo_pendente",
    `${solicitante.nome} gostaria de adicionar você como amigo.`,
    origemUsuario(solicitante)
  );
}

export function notificarSolicitacaoAmigoAceita(
  cliente: PoolClient,
  usuario: UsuarioNotificado,
  solicitanteId: number
): Promise<number[]> {
  return notificar(
    cliente,
    [solicitanteId],
    "amigo_aceito",
    `A sua solicitação de amizade para ${usuario.nome} foi aceita.`,
    origemUsuario(usuario)
  );
}

export function notificarConviteEvento(
  cliente: PoolClient,
  destinatarioId: number,
  amigo: UsuarioNotificado,
  evento: EventoNotificado
): Promise<number[]> {
  return notificar(
    cliente,
    [destinatarioId],
    "convite_evento",
    `${amigo.nome} convidou você para o evento "${evento.titulo}".`,
    origemEvento(evento)
  );
}

function notificar(
  cliente: PoolClient,
  usuarioIds: number[],
  tipo: TipoNotificacao,
  mensagem: string,
  origem: OrigemNotificacao
): Promise<number[]> {
  return criarNotificacoes(
    cliente,
    usuarioIds.map((usuarioId) => ({
      usuarioId,
      tipo,
      titulo: TITULOS[tipo],
      mensagem,
      origem,
    }))
  );
}

const origemEvento = ({ id }: EventoNotificado): OrigemNotificacao => ({
  tipo: "evento",
  id,
});

const origemUsuario = ({ id }: Pick<UsuarioNotificado, "id">): OrigemNotificacao => ({
  tipo: "usuario",
  id,
});

const juntar = (itens: string[]): string =>
  itens.length > 1 ? `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}` : itens.join("");
