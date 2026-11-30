export type EstatisticasEvento = {
  totalVisualizacoes: number;
  totalInscricoes: number;
  inscricoesConfirmadas: number;
  inscricoesCanceladas: number;
  listaEspera: number;
  capacidadeMaxima: number;
};

export type InscricaoRecente = {
  id: number;
  nome: string;
  cursos: string[];
  dataInscricao: string;
};

export type DistribuicaoCurso = {
  curso: string;
  quantidade: number;
};