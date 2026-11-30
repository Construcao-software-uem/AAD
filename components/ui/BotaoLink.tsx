import Link from "next/link";
import type { ComponentProps } from "react";
import { classesBotao, type VarianteBotao, type TamanhoBotao } from "@/lib/estilos-ui";

type BotaoLinkProps = ComponentProps<typeof Link> & {
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
};

export default function BotaoLink({ variante = "primario", tamanho = "md", className = "", children, ...props }: BotaoLinkProps) {
  return (
    <Link {...props} className={`${classesBotao(variante, tamanho)} ${className}`}>
      {children}
    </Link>
  );
}