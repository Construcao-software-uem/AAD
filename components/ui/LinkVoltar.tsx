import Link from "next/link";

type LinkVoltarProps = {
  href: string;
  texto?: string;
};

export default function LinkVoltar({ href, texto = "Voltar ao início" }: LinkVoltarProps) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
      <span aria-hidden="true">←</span>
      {texto}
    </Link>
  );
}