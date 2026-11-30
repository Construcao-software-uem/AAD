import type { StatusEvento } from "@/types/evento";

export interface EventoFavorito {
  eventoId: number;
  titulo: string;
  categoria: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  local: string;
  imagemCapa: string;
  statusEvento: StatusEvento;
  encerrado: boolean;
  favoritadoEm: Date;
}