export const FILTROS_EVENTOS_VAZIOS = {
  busca: "",
  categoria: "",
  organizador: "",
  de: "",
  ate: "",
  situacao: "",
};

export type FiltrosEventos = typeof FILTROS_EVENTOS_VAZIOS;

// Marcas combinantes produzidas pela decomposição dos acentos usuais em português.
export const ACENTOS_COMBINANTES = "[\u0300-\u036f]";
const acentosCombinantes = new RegExp(ACENTOS_COMBINANTES, "g");

export function normalizarTextoBusca(texto: string) {
  return texto.toLowerCase().normalize("NFD").replace(acentosCombinantes, "");
}

export function separarTermosBusca(busca: string) {
  return normalizarTextoBusca(busca).trim().split(/\s+/).filter(Boolean);
}

export function opcoesDosEventos(valores: string[]) {
  return [...new Set(valores)].sort((a, b) => a.localeCompare(b, "pt-BR"));
}
