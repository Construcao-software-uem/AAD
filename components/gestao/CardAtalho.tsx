import Link from "next/link";
import Image from "next/image";

type CardAtalhoProps = {
  titulo: string;
  descricao: string;
  href: string;
  icone: string;
};

export default function CardAtalho({
  titulo,
  descricao,
  href,
  icone,
}: CardAtalhoProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-2xl bg-surface px-5 py-3 shadow-md transition hover:bg-blue-50"
    >
      <Image src={icone} alt="" width={28} height={28} />

      <div className="flex-1">
        <h3 className="font-semibold text-primary">
          {titulo}
        </h3>

        <p className="mt-1 text-sm text-text-muted">
          {descricao}
        </p>
      </div>

      <Image
        src="/icons/chevron-right.svg"
        alt=""
        width={20}
        height={20}
      />
    </Link>
  );
}