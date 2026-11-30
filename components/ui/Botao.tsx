import type { ComponentProps } from "react";
import { classesBotao, type VarianteBotao, type TamanhoBotao } from "@/lib/estilos-ui";

type BotaoProps = ComponentProps<"button"> & {
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
};

export default function Botao({ variante = "primario", tamanho = "md", type = "button", className = "", children, ...props }: BotaoProps) {
  return (
    <button {...props} type={type} className={`${classesBotao(variante, tamanho)} ${className}`}>
      {children}
    </button>
  );
}