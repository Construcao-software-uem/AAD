import type { Usuario } from "@/types/usuario";

export function rotaInicialPorPerfil(perfil?: Usuario["perfil"]): string {
  switch (perfil) {
    case "organizador":
      return "/organizador";

    case "administrador":
      return "/admin";

    default:
      return "/inicio";
  }
}