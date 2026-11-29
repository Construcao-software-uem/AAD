// Evento completo, como a edição e as rotas de gestão o enxergam.
// As datas vêm no formato "AAAA-MM-DDTHH:mm", o mesmo do input datetime-local.
export type EventoGerenciavel = {
  id: number;
  titulo: string;
  descricao: string;
  local: string;
  categoria: string;
  imagem_capa: string;
  capacidade_maxima: number;
  inicio: string;
  fim: string;
  status: string;
  organizador_id: number;
  interesses: number[];
};

// Uma linha da tela "Gerenciar eventos".
export type EventoGestao = {
  id: number;
  titulo: string;
  descricao: string;
  local: string;
  categoria: string;
  inicio: string;
  fim: string;
  status: string;
  motivo_rejeicao: string | null;
  capacidade_maxima: number;
  inscritos: number;
  organizador_id: number;
  organizador_nome: string;
  organizador_responsavel: string;
};

export type StatusEvento = "pendente" | "aprovado" | "rejeitado" | "cancelado";

export interface Evento {
  id: number;
  titulo: string;
  descricao: string;
  dataHoraInicio: Date;
  dataHoraFim: Date;
  local: string;
  categoria: string;
  imagemCapa: string;
  capacidadeMaxima: number;
  status: StatusEvento;
  motivoRejeicao: string | null;
  organizadorId: number;
}

export interface EventoComOrganizador extends Evento {
  organizadorNome: string;
  organizadorEmail: string;
}

export type EventoDoOrganizador = Pick<
  Evento,
  "id" | "titulo" | "dataHoraInicio" | "local" | "categoria" | "status" | "motivoRejeicao"
>;
export interface EventoPublico {
  id: number;
  titulo: string;
  descricao: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  local: string;
  categoria: string;
  imagemCapa: string;
  nomeOrganizador: string;
  organizadorId: number;
}
