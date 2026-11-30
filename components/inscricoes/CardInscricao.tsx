import { BOTAO_BASE, VARIANTES_BOTAO } from "@/lib/estilos-ui";
import Link from "next/link";
import type { InscricaoDoUsuario } from "@/types/inscricao";
import {
    formatarPeriodoEvento,
    formatarHorarioEvento,
} from "@/lib/formatacao-evento";
import BotaoCancelarInscricao from "./BotaoCancelarInscricao";


type CardInscricaoProps = {
    inscricao: InscricaoDoUsuario;
};

export default function CardInscricao({ inscricao }: CardInscricaoProps) {
    const confirmada = inscricao.statusInscricao === "confirmada";
    const podeCancelar =
        confirmada &&
        inscricao.statusEvento === "aprovado" &&
        !inscricao.encerrado;
    const encerrado = confirmada && inscricao.encerrado;
    const eventoCancelado = inscricao.statusEvento === "cancelado";


    const { dataHoraInicio: inicio, dataHoraFim: fim } = inscricao;

    return (
        <article className="flex flex-col gap-4 rounded-xl bg-surface p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">
                        {inscricao.titulo}
                    </h2>

                    <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${eventoCancelado
                                ? "bg-red-100 text-red-700"
                                : encerrado
                                    ? "bg-gray-200 text-gray-700"
                                    : confirmada
                                        ? "bg-green-100 text-green-700"
                                        : "bg-red-100 text-red-700"
                            }`}
                    >
                        {eventoCancelado
                            ? "Evento cancelado"
                            : encerrado ? "Evento encerrado" : confirmada ? "Confirmada" : "Cancelada"}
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
                    {inscricao.local}
                </p>
            </div>

            <div className="flex w-full shrink-0 flex-col gap-2 sm:w-48">
                <Link
                    href={`/eventos/${inscricao.eventoId}`}
                    className={`${BOTAO_BASE} ${VARIANTES_BOTAO.primario}`}
                >
                    Ver detalhes
                </Link>

                <BotaoCancelarInscricao
                    eventoId={inscricao.eventoId}
                    podeCancelar={podeCancelar}
                />
            </div>
        </article>
    );
}