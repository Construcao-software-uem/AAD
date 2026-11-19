import type { PerfilUsuario } from "@/types/usuario";

export interface Interesse {
  id: number;
  nome: string;
}

export interface Perfil {
  id: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  solicitouOrganizador: boolean;
  cursos: string[];
  fotoPerfil: string | null;
  interesses: Interesse[];
}

export interface AlteracoesPerfil {
  nome: string;
  email: string;
  cursos: unknown[];
  interesses: number[];
  foto: FormDataEntryValue | null;
  senhaAtual: string;
  novaSenha: string;
  novaSenhaConfirmada: string;
}