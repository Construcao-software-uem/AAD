import type { Notificacao, TipoNotificacao } from "@/types/notificacao";

type DadosLink = Pick<Notificacao, "tipo" | "origem">;

const paginaDoEvento = ({ origem }: DadosLink) => `/eventos/${origem.id}`;
const pagina = (caminho: string) => () => caminho;

const LINKS: Record<TipoNotificacao, ((notificacao: DadosLink) => string) | null> = {
  evento_aprovado: paginaDoEvento,
  evento_rejeitado: pagina("/eventos/gerenciar"),
  evento_excluido: null,
  evento_cancelado: pagina("/minhas-inscricoes"),
  evento_alterado: pagina("/minhas-inscricoes"),
  inscricao_efetivada: pagina("/minhas-inscricoes"),
  conta_aprovada: pagina("/organizador"),
  conta_recusada: null,
  conta_desativada: null,
  conta_reativada: pagina("/inicio"),
  evento_relevante: paginaDoEvento,
  evento_perfil_seguido: paginaDoEvento,
  lembrete_evento: paginaDoEvento,
  amigo_pendente: pagina("/meus-amigos"),
  amigo_aceito: pagina("/meus-amigos"),
  convite_evento: paginaDoEvento,
};

export function linkDaNotificacao(notificacao: DadosLink): string | null {
  return LINKS[notificacao.tipo]?.(notificacao) ?? null;
}
