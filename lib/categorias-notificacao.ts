import type { CategoriaNotificacao } from "@/types/notificacao";

export const CATEGORIAS_NOTIFICACAO: Record<CategoriaNotificacao, { titulo: string; descricao: string }> = {
  eventos_relevantes: {
    titulo: "Eventos do seu interesse",
    descricao: "Novos eventos nas áreas de interesse do seu perfil.",
  },
  perfis_seguidos: {
    titulo: "Perfis que você segue",
    descricao: "Novos eventos publicados por entidades e professores que você segue.",
  },
  lista_espera: {
    titulo: "Lista de espera",
    descricao: "Vagas liberadas e cancelamentos dos eventos em que você está na lista de espera.",
  },
  amizades: {
    titulo: "Amizades",
    descricao: "Solicitações de amizade e convites de amigos para eventos.",
  },
  lembretes: {
    titulo: "Lembretes",
    descricao: "Aviso dois dias antes dos eventos em que você está inscrito.",
  },
};
