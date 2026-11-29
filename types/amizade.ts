export type RelacaoAmizade = "nenhuma" | "amigos" | "enviada" | "recebida";

export type UsuarioResumo = {
  id: number;
  nome: string;
  fotoPerfil: string | null;
  cursos: string[];
};

export type UsuarioComRelacao = UsuarioResumo & {
  relacao: RelacaoAmizade;
  solicitacaoId: number | null;
};

export type PerfilUsuarioPublico = UsuarioComRelacao & {
  interesses: string[];
};

export type SolicitacaoAmizade = {
  id: number;
  usuario: UsuarioResumo;
  criadoEm: string;
};

export type SolicitacoesAmizade = {
  recebidas: SolicitacaoAmizade[];
  enviadas: SolicitacaoAmizade[];
};

export type ParticipacaoAmigo = "inscrito" | "interessado";

export type AmigoNoEvento = UsuarioResumo & {
  participacao: ParticipacaoAmigo;
};

export type PrivacidadeAmizades = {
  mostrarInscricoes: boolean;
  mostrarFavoritos: boolean;
};
