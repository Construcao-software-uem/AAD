import type { StatusEvento } from "@/types/evento";

export type StatusInscricao = "confirmada" | "cancelada";

export interface DisponibilidadeInscricao {
  eventoId: number;
  capacidadeMaxima: number;
  vagasRestantes: number;
  statusEvento: StatusEvento;
  statusInscricao: StatusInscricao | null;
  posicaoListaEspera: number | null;
  encerrado: boolean;
}

export interface InscricaoDoUsuario {
  inscricaoId: number;
  eventoId: number;
  titulo: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  local: string;
  statusInscricao: StatusInscricao;
  statusEvento: StatusEvento;
  encerrado: boolean;
}

export interface EntradaListaEsperaDoUsuario {
  entradaId: number;
  eventoId: number;
  titulo: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  local: string;
  posicao: number;
  statusEvento: StatusEvento;
  encerrado: boolean;
}
