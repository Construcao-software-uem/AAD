import Link from "next/link";
import type { EntradaListaEsperaDoUsuario } from "@/types/inscricao";
import {
    formatarPeriodoEvento,
    formatarHorarioEvento,
} from "@/lib/formatacao-evento";
import BotaoSairListaEspera from "./BotaoSairListaEspera";

type CardListaEsperaProps = {
    entrada: EntradaListaEsperaDoUsuario;
};

export default function CardListaEspera({ entrada }: CardListaEsperaProps) {
    const inicio = entrada.dataHoraInicio.toISOString();
    const fim = entrada.dataHoraFim.toISOString();

    return (
        <article className="flex flex-col gap-4 rounded-xl bg-slate-50 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{entrada.titulo}</h2>

                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                        {entrada.encerrado
                            ? "Evento encerrado"
                            : `Posição ${entrada.posicao} na fila`}
                    </span>
                </div>

                <p>
                    <span className="font-medium">Período: </span>
                    {formatarPeriodoEvento(inicio, fim)}
                </p>

                <p>
                    <span className="font-medium">Horário: </span>
                    {formatarHorarioEvento(inicio, fim)}
                </p>

                <p>
                    <span className="font-medium">Local: </span>
                    {entrada.local}
                </p>
            </div>

            <div className="flex w-full shrink-0 flex-col gap-2 sm:w-48">
                <Link
                    href={`/eventos/${entrada.eventoId}`}
                    className="rounded-md bg-[#05479A] px-4 py-2 text-center font-semibold text-white transition hover:brightness-90"
                >
                    Ver detalhes
                </Link>

                <BotaoSairListaEspera eventoId={entrada.eventoId} />
            </div>
        </article>
    );
}
