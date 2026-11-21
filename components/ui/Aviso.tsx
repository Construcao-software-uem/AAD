"use client";

import Image from "next/image";

type TipoAviso = "sucesso" | "erro";

type AvisoProps = {
    tipo: TipoAviso;
    titulo: string;
    mensagem: string;
    fixo?: boolean;
    onFechar: () => void;
};

export default function Aviso({
    tipo,
    titulo,
    mensagem,
    fixo = false,
    onFechar,
}: AvisoProps) {
    const sucesso = tipo === "sucesso";

    return (
        <div
            role={sucesso ? "status" : "alert"}
            className={`flex items-start gap-4 rounded-xl p-4 text-black
                ${sucesso ? "bg-green-200" : "bg-red-200"}
                ${fixo
                    ? "fixed inset-x-4 top-20 z-[60] mx-auto max-w-md shadow-lg"
                    : "w-full"
                }`}
        >
            <div className={`shrink-0 rounded-full p-2 ${
                sucesso ? "bg-green-700" : "bg-red-700"
            }`}>
                <Image
                    src={sucesso ? "/icons/check.svg" : "/icons/circle-alert.svg"}
                    alt=""
                    width={24}
                    height={24}
                    className="brightness-0 invert"
                />
            </div>

            <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold">{titulo}</h3>
                <p className="text-sm text-gray-800">{mensagem}</p>
            </div>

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