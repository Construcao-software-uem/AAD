export type VarianteBotao =
  | "primario"
  | "secundario"
  | "neutro"
  | "perigo"
  | "perigo-contornado";

export type TamanhoBotao = "sm" | "md" | "lg";

export const BOTAO_ESTRUTURA =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition";

export const TAMANHOS_BOTAO = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-8 py-3 text-lg",
};

export const BOTAO_BASE =
  `${BOTAO_ESTRUTURA} ${TAMANHOS_BOTAO.md}`;

export const VARIANTES_BOTAO = {
  primario: "bg-primary text-white hover:brightness-90",
  secundario: "border border-primary text-primary hover:bg-blue-50",
  neutro: "border border-border-default text-gray-700 hover:bg-gray-100",
  perigo: "bg-red-700 text-white hover:brightness-90",
  "perigo-contornado": "border border-red-700 text-red-700 hover:bg-red-50",
};

export function classesBotao(variante: VarianteBotao = "primario", tamanho: TamanhoBotao = "md") {
  return `${BOTAO_ESTRUTURA} ${TAMANHOS_BOTAO[tamanho]} ${VARIANTES_BOTAO[variante]}`;
}

export const CAMPO_ESTRUTURA =
  "rounded-lg border bg-surface text-sm transition focus-visible:outline-2 focus-visible:outline-primary";

export const CAMPO_BASE =
  `${CAMPO_ESTRUTURA} w-full border-border-default p-3`;
  
export const CARD_BASE =
  "rounded-xl bg-surface p-4 shadow-sm";

export const SELO_BASE =
  "rounded-full px-3 py-1 text-xs font-semibold";