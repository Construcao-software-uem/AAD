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
    descricao: "Quando você conseguir uma vaga em um evento da lista de espera.",
  },
  amizades: {
    titulo: "Amizades",
    descricao: "Solicitações de amizade recebidas e aceitas.",
  },
  lembretes: {
    titulo: "Lembretes",
    descricao: "Aviso dois dias antes dos eventos em que você está inscrito.",
  },
};
