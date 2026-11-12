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
};

// Uma linha da tela "Gerenciar eventos".
export type EventoGestao = {
  id: number;
  titulo: string;
  local: string;
  categoria: string;
  inicio: string;
  status: string;
  capacidade_maxima: number;
  inscritos: number;
  organizador_id: number;
  organizador_nome: string;
};