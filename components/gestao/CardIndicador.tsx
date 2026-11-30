import Image from "next/image";

type CardIndicadorProps = {
  titulo: string;
  valor: number;
  icone: string;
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
  variante = "azul",
  porcentagem = false,
}: CardIndicadorProps) {
  return (
    <article className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-md">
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
    </article>
  );
}
