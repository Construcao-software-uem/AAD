export function rotuloTipoOrganizador(tipo: string | null): string {
  if (tipo === "professor") return "Professor";
  if (tipo === "coordenador") return "Coordenador";
  return "Entidade organizadora";
}
