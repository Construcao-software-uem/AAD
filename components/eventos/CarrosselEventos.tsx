"use client";

import { useState } from "react";
import Image from "next/image";
import type { EventoPublico } from "@/types/evento";
import { formatarPeriodoEvento, formatarHorarioEvento } from "@/lib/formatacao-evento";
import Link from "next/link";

type CarrosselEventosProps = {
    eventos: EventoPublico[];
    somenteVisualizacao?: boolean;
    idsEventosInscritos?: number[];
};

export default function CarrosselEventos({ eventos, somenteVisualizacao = false, idsEventosInscritos = [] }: CarrosselEventosProps) {

    const [indiceAtual, setIndiceAtual] = useState(0);

    const indiceAtivo =
        eventos.length > 0 ? indiceAtual % eventos.length : 0;

    const eventoAtual = eventos[indiceAtivo];

    if (!eventoAtual) {
        return null;
    }
    const inscrito = idsEventosInscritos.includes(eventoAtual.id);

    function avancar() {
        setIndiceAtual((indice) => (indice + 1) % eventos.length);
    }

    function voltar() {
        setIndiceAtual(
            (indice) => (indice - 1 + eventos.length) % eventos.length
        );
    }

    return (
        <section
            aria-label="Eventos em destaque"
            className="relative overflow-hidden bg-slate-900 text-white"
        >
            <Image
                src={eventoAtual.imagemCapa}
                alt=""
                fill
                sizes="100vw"
                className="object-cover"
            />

            <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/50 to-black/20" />

            <div className="relative flex min-h-[560px] w-full flex-col justify-center gap-4 px-6 py-16 lg:min-h-[720px]">
                <h2 className="max-w-6xl text-4xl font-bold sm:text-6xl lg:text-8xl">
                    {eventoAtual.titulo}
                </h2>

                <p className="max-w-6xl text-base leading-snug sm:text-lg lg:text-xl">
                    {eventoAtual.descricao}
                </p>

                <div className="grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
                    <dl className="grid grid-cols-1 items-center gap-4 rounded-xl border border-white/50 bg-white/35 px-6 py-4 backdrop-blur-sm sm:grid-cols-3">
                        <div>
                            <dt className="text-xs text-white/70">
                                Período
                            </dt>
                            <dd className="text-sm font-medium">
                                {formatarPeriodoEvento(
                                    eventoAtual.dataHoraInicio,
                                    eventoAtual.dataHoraFim
                                )}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-xs text-white/70">
                                Horário
                            </dt>
                            <dd className="text-sm font-medium">
                                {formatarHorarioEvento(
                                    eventoAtual.dataHoraInicio,
                                    eventoAtual.dataHoraFim
                                )}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-xs text-white/70">
                                Local
                            </dt>
                            <dd className="text-sm font-medium">
                                {eventoAtual.local}
                            </dd>
                        </div>
                    </dl>

                    <Link
                        href={`/eventos/${eventoAtual.id}`}
                        className={`flex items-center justify-center rounded-xl px-6 py-4 text-center text-lg font-bold transition hover:brightness-90 lg:text-2xl ${inscrito
                            ? "bg-gray-200 text-text-muted"
                            : "bg-white text-black"
                            }`}
                    >
                        {somenteVisualizacao
                            ? "Ver detalhes"
                            : inscrito
                                ? "Já inscrito"
                                : "Inscreva-se gratuitamente!"}
                    </Link>

                </div>
            </div>

            <div className="relative z-10 mx-6 flex flex-wrap items-center gap-4 border-t border-white/70 py-4">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={voltar}
                        aria-label="Evento anterior"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 transition hover:bg-white"
                    >
                        <Image
                            src="/icons/chevron-left.svg"
                            alt=""
                            width={24}
                            height={24}
                        />
                    </button>

                    <button
                        type="button"
                        onClick={avancar}
                        aria-label="Próximo evento"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 transition hover:bg-white"
                    >
                        <Image
                            src="/icons/chevron-right.svg"
                            alt=""
                            width={24}
                            height={24}
                        />
                    </button>

                    <span className="ml-2 text-sm">
                        Descubra mais eventos
                    </span>
                </div>

                <div className="flex w-full min-w-0 gap-3 overflow-x-auto p-1 lg:w-auto lg:flex-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {eventos.map((evento, indice) => (
                        <button
                            key={evento.id}
                            type="button"
                            onClick={() => setIndiceAtual(indice)}
                            aria-pressed={indiceAtivo === indice}
                            title={evento.titulo}
                            className={`w-60 shrink-0 cursor-pointer rounded-xl border-2 bg-white px-3 py-2 text-left text-black transition ${indiceAtivo === indice
                                ? "border-primary"
                                : "border-transparent hover:border-blue-200"
                                }`}
                        >
                            <span className="block truncate text-sm font-semibold">
                                {evento.titulo}
                            </span>

                            <span className="block truncate text-xs text-text-muted">
                                {evento.nomeOrganizador}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}