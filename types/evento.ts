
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
}
