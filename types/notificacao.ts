export type TipoNotificacao =
  | "evento_aprovado"
  | "evento_rejeitado"
  | "evento_excluido"
  | "evento_cancelado"
  | "evento_alterado"
  | "conta_aprovada"
  | "conta_recusada"
  | "conta_desativada"
  | "conta_reativada";

export type TipoNotificacaoConta = Extract<TipoNotificacao, `conta_${string}`>;

export type TipoOrigemNotificacao = "evento" | "usuario";

export interface OrigemNotificacao {
  tipo: TipoOrigemNotificacao;
  id: number;
}

export interface Notificacao {
  id: number;
  usuarioId: number;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string;
  origem: OrigemNotificacao;
  lidaEm: Date | null;
  criadoEm: Date;
}

export type NovaNotificacao = Pick<
  Notificacao,
  "usuarioId" | "tipo" | "titulo" | "mensagem" | "origem"
>;

export type CanalEnvio = "email";

export type StatusEnvio = "pendente" | "enviado" | "falhou";

export interface EnvioNotificacao {
  id: number;
  notificacaoId: number;
  canal: CanalEnvio;
  status: StatusEnvio;
  erro: string | null;
  tentadoEm: Date;
}
