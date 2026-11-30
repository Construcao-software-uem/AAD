import Image from "next/image";
import Link from "next/link";

type CardIndicadorProps = {
  titulo: string;
  valor: number;
  icone: string;
  href: string;
  variante?: "azul" | "verde" | "amarelo" | "vermelho";
  porcentagem?: boolean;
};

const cores = {
  azul: "bg-blue-100",
  verde: "bg-green-100",
  amarelo: "bg-amber-100",
  vermelho: "bg-red-100",
};

export default function CardIndicador({
  titulo,
  valor,
  icone,
  href,
  variante = "azul",
  porcentagem = false,
}: CardIndicadorProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-md transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
    >
      <div className={`rounded-xl p-3 ${cores[variante]}`}>
        <Image src={icone} alt="" width={28} height={28} className="brightness-0" />
      </div>

      <div>
        <p className="text-sm font-semibold text-gray-600">
          {titulo}
        </p>

        <p className="text-3xl font-bold text-[#000000]">
          {porcentagem ? `${valor}%` : valor}
        </p>
      </div>
    </Link>
  );
}
