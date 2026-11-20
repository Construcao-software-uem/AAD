import Image from "next/image";

type TipoAviso = "sucesso" | "erro";

type AvisoProps = {
  tipo: TipoAviso;
  mensagem: string;
  onFechar: () => void;
};

const ESTILOS: Record<TipoAviso, string> = {
  sucesso: "border-green-600 bg-green-200",
  erro: "border-red-600 bg-red-200",
};

export default function Aviso({ tipo, mensagem, onFechar }: AvisoProps) {
  return (
    <div
      role={tipo === "erro" ? "alert" : "status"}
      className={`fixed left-1/2 top-20 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-xl border-l-4 p-4 shadow-lg ${ESTILOS[tipo]}`}
    >
      <p className="flex-1 text-sm text-gray-900">{mensagem}</p>
      <button
        type="button"
        aria-label="Fechar aviso"
        onClick={onFechar}
        className="shrink-0 cursor-pointer"
      >
        <Image src="/icons/x.svg" alt="" width={20} height={20} />
      </button>
    </div>
  );
}