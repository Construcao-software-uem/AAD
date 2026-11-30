import Image from "next/image";
import Link from "next/link";

type CardIndicadorProps = {
  titulo: string;
  valor: number;
  icone: string;
  href?: string;
  variante?: "azul" | "verde" | "amarelo" | "vermelho";
  porcentagem?: boolean;
  tamanho?: "padrao" | "compacto";
};

const cores = {
  azul: "bg-blue-100",
  verde: "bg-green-100",
  amarelo: "bg-amber-100",
  vermelho: "bg-red-100",
};

export default function CardIndicador({ titulo, valor, icone, href, variante = "azul", porcentagem = false, tamanho = "padrao" }: CardIndicadorProps) {
  const compacto = tamanho === "compacto";

const classeBase = `flex items-center gap-4 rounded-2xl bg-white shadow-md ${
  compacto ? "p-3" : "p-5"
}`;

  const conteudo = (
    <>
      <div className={`rounded-xl p-3 ${cores[variante]}`}>
        <Image
          src={icone}
          alt=""
          width={28}
          height={28}
          className="brightness-0"
        />
      </div>

      <div>
        <p className="text-sm font-semibold text-text-muted">
          {titulo}
        </p>

        <p className="text-3xl font-bold text-[#000000]">
          {porcentagem ? `${valor}%` : valor}
        </p>
      </div>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={`${classeBase} transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700`}
      >
        {conteudo}
      </Link>
    );
  }

  return (
    <article className={classeBase}>
      {conteudo}
    </article>
  );
}