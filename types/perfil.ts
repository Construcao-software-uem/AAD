export interface Interesse {
  id: number;
  nome: string;
}

export interface Perfil {
  id: number;
  nome: string;
  email: string;
  curso: string | null;
  fotoPerfil: string | null;
  interesses: Interesse[];
}
export interface DadosNomeEmail {
  nome: string;
  email: string;
}
export interface DadosAlteracaoSenha {
  senhaAtual: string;
  novaSenha: string;
  novaSenhaConfirmada: string;
}