import type { PerfilUsuario } from "@/types/usuario";

export const temCursos = (perfil: PerfilUsuario): boolean =>
  perfil !== "administrador";

export const temInteresses = (perfil: PerfilUsuario): boolean =>
  perfil === "comum";
