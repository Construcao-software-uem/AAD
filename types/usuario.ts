export type PerfilFormulario = "participante" | "organizador";

export type PerfilUsuario = "comum" | "organizador" | "administrador";

export type TipoOrganizacaoFormulario =
  | "extensao"
  | "pesquisa"
  | "professor"
  | "centro-academico"
  | "empresa-junior"
  | "organizacao-estudantil"
  | "departamento"
  | "instituicao"
  | "outro";

export type TipoOrganizador = "professor" | "entidade" | "coordenador";

export interface DadosCadastro {
  perfil: PerfilFormulario;
  nome: string;
  email: string;
  cursos: string[];
  interesses?: number[];
  senha: string;
  senhaConfirmada: string;
  nomeEntidade?: string;
  tipo?: TipoOrganizacaoFormulario;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
}
export interface ErroCampo {
  campo: string;
  mensagem: string;
}
