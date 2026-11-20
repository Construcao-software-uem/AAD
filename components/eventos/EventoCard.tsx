import BotaoFavorito from "@/components/eventos/BotaoFavorito";
import Image from "next/image";
import Link from "next/link";

type EventoCardProps = {
    id: number;
    titulo: string;
    categoria: string;
    periodo: string;
    horario: string;
    local: string;
    imagem: string;
    somenteVisualizacao?: boolean;
};

export default function EventoCard({ id, titulo, categoria, periodo, horario, local, imagem, somenteVisualizacao }: EventoCardProps) {
    return (
        <article className="flex h-full flex-col overflow-hidden rounded-xl bg-white text-black shadow-md">
            <div className="relative aspect-video bg-blue-100">
                <Link href={`/eventos/${id}`} className="absolute inset-0">
                    <Image
                        src={imagem}
                        alt={titulo}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                    />
                </Link>

                {!somenteVisualizacao && (
                    <div className="absolute right-3 top-3 z-10">
                        <BotaoFavorito />
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col gap-2 p-3">
                <div className="flex min-h-12 items-start justify-between gap-2">
                    <h3 className="min-w-0 flex-1 text-base font-semibold">
                        <Link href={`/eventos/${id}`} className="hover:underline">
                            {titulo}
                        </Link>
                    </h3>
                    <span className="max-w-[45%] rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-[#05479A]">
                        {categoria}
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <p className="mb-1 text-xs text-gray-500">Período</p>

                        <p className="flex items-center gap-1 text-sm text-gray-700">
                            <Image
                                src="/icons/calendar.svg"
                                alt=""
                                width={16}
                                height={16}
                                className="shrink-0"
                            />
                            <span>{periodo}</span>
                        </p>
                    </div>

                    <div>
                        <p className="mb-1 text-xs text-gray-500">Horário</p>

                        <p className="flex items-center gap-1 text-sm text-gray-700">
                            <Image
                                src="/icons/clock.svg"
                                alt=""
                                width={16}
                                height={16}
                                className="shrink-0"
                            />
                            <span>{horario}</span>
                        </p>
                    </div>
                </div>

                <div className="mt-auto flex items-end justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="mb-1 text-xs text-gray-500">Local</p>

                        <p className="flex items-start gap-1 text-sm text-gray-700">
                            <Image
                                src="/icons/map-pin.svg"
                                alt=""
                                width={16}
                                height={16}
                                className="mt-0.5 shrink-0"
                            />
                            <span className="min-w-0 break-words">{local}</span>
                        </p>
                    </div>

                    {somenteVisualizacao ? (
                        <Link
                            href={`/eventos/${id}`}
                            className="shrink-0 rounded-md bg-[#05479A] px-4 py-1 text-sm font-semibold text-white transition hover:brightness-90"
                        >
                            Ver detalhes
                        </Link>
                    ) : (
                        <button
                            type="button"
                            className="shrink-0 rounded-md bg-[#05479A] px-4 py-1 text-sm font-semibold text-white transition hover:brightness-90"
                        >
                            Inscrever-se
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}