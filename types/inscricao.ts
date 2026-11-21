import type { StatusEvento } from "@/types/evento";

export type StatusInscricao = "confirmada" | "cancelada";

export interface DisponibilidadeInscricao {
  eventoId: number;
  capacidadeMaxima: number;
  vagasRestantes: number;
  statusEvento: StatusEvento;
  statusInscricao: StatusInscricao | null;
  encerrado: boolean;
}