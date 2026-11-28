import Image from "next/image";
import Link from "next/link";
import BotaoFavorito from "@/components/eventos/BotaoFavorito";
import BotaoInscricao from "@/components/eventos/BotaoInscricao";
import BotaoSeguir from "@/components/seguidores/BotaoSeguir";
import {
  formatarPeriodoEvento,
  formatarHorarioEvento,
} from "@/lib/formatacao-evento";
import type { EventoPublico } from "@/types/evento";
import type { DisponibilidadeInscricao } from "@/types/inscricao";

type EventoBannerProps = {
  evento: EventoPublico;
  somenteVisualizacao?: boolean;
  disponibilidade: DisponibilidadeInscricao;
  autenticado: boolean;
  favoritado?: boolean;
  seguindoOrganizador?: boolean;
};

export default function EventoBanner({ evento, somenteVisualizacao = false, disponibilidade, autenticado, favoritado = false, seguindoOrganizador = false }: EventoBannerProps) {
  const cancelado = disponibilidade.statusEvento === "cancelado";
  const encerrado = disponibilidade.encerrado;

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

        <h1 className=" text-3xl font-bold lg:text-4xl">
          {evento.titulo}
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm">
            Organizado por{" "}
            <Link
              href={`/organizadores/${evento.organizadorId}`}
              className="font-semibold underline"
            >
              {evento.nomeOrganizador}
            </Link>
          </p>

          {!somenteVisualizacao && (
            <BotaoSeguir
              organizadorId={evento.organizadorId}
              organizadorNome={evento.nomeOrganizador}
              seguindoInicial={seguindoOrganizador}
              autenticado={autenticado}
              variante="claro"
            />
          )}
        </div>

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

              <span className="text-sm font-medium">
                {valor}
              </span>
            </div>
          ))}
        </div>

        {cancelado ? (
          <span className="w-fit rounded-full bg-red-100 px-4 py-1 text-sm font-semibold text-red-700">
            Evento cancelado
          </span>
        ) : encerrado ? (
          <span className="w-fit rounded-full bg-gray-200 px-4 py-1 text-sm font-semibold text-gray-700">
            Evento encerrado
          </span>
        ) : (
          <p className="text-sm font-medium">
            {disponibilidade.vagasRestantes > 0
              ? `${disponibilidade.vagasRestantes} vagas disponíveis`
              : "O evento não possui vagas."}
          </p>
        )}

        {!somenteVisualizacao && (
        <div className="flex items-start gap-3">
          {!cancelado && !encerrado && (
            <div className="max-w-xs flex-1">
              <BotaoInscricao
                disponibilidade={disponibilidade}
                autenticado={autenticado}
              />
            </div>
          )}

          <BotaoFavorito
            eventoId={evento.id}
            favoritado={favoritado}
            autenticado={autenticado}
            redirecionarAoRemover={cancelado ? "/meus-favoritos" : undefined}
          />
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