import Image from "next/image";
import BotaoFavorito from "@/components/eventos/BotaoFavorito";
import {
  formatarPeriodoEvento,
  formatarHorarioEvento,
} from "@/lib/formatacao-evento";
import type { EventoPublico } from "@/types/evento";

export default function EventoBanner({
  evento,
  somenteVisualizacao = false,
}: {
  evento: EventoPublico;
  somenteVisualizacao?: boolean;
}) {
  const informacoes = [
    {
      icone: "calendar",
      valor: formatarPeriodoEvento(evento.dataHoraInicio, evento.dataHoraFim),
    },
    {
      icone: "clock",
      valor: formatarHorarioEvento(evento.dataHoraInicio, evento.dataHoraFim),
    },
    {
      icone: "map-pin",
      valor: evento.local,
    },
  ];

  return (
    <section className="grid gap-8 rounded-2xl bg-[#05479A] p-8 text-white lg:grid-cols-[3fr_2fr]">
      <div className="flex flex-col justify-center gap-5">
        <span className="w-fit rounded-full bg-white px-4 py-1 text-sm font-medium text-[#05479A]">
          {evento.categoria}
        </span>

        <h1 className="text-3xl font-bold lg:text-4xl">
          {evento.titulo}
        </h1>

        <div className="grid gap-4 rounded-xl border border-white/30 bg-white/20 p-4 sm:grid-cols-3">
          {informacoes.map(({ icone, valor }) => (
            <div key={icone} className="flex items-center gap-3">
              <Image
                src={`/icons/${icone}.svg`}
                alt=""
                width={24}
                height={24}
                className="shrink-0 brightness-0 invert"
              />
              <span className="text-sm font-medium">{valor}</span>
            </div>
          ))}
        </div>

        {!somenteVisualizacao && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg bg-white px-10 py-3 font-semibold text-[#05479A] transition hover:brightness-90"
            >
              Inscrever-se
            </button>

            <BotaoFavorito />
          </div>
        )}
      </div>

      <div className="relative aspect-video overflow-hidden rounded-xl">
        <Image
          src={evento.imagemCapa}
          alt={evento.titulo}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 40vw"
        />
      </div>
    </section>
  );
}