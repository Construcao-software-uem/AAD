export interface OrganizadorSeguido {
  id: number;
  nome: string;
  tipoOrganizador: string | null;
  fotoPerfil: string | null;
}

export interface PerfilOrganizador extends OrganizadorSeguido {
  totalSeguidores: number;
}
