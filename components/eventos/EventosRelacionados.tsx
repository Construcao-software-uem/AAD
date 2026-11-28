import EventoCard from "@/components/eventos/EventoCard";
import type { EventoPublico } from "@/types/evento";
import {
  formatarPeriodoEvento,
  formatarHorarioEvento,
} from "@/lib/formatacao-evento";

export default function EventosRelacionados({
  eventos,
  somenteVisualizacao = false,
  idsEventosInscritos = [],
  idsEventosFavoritos = [],
  autenticado = false,
}: {
  eventos: EventoPublico[];
  somenteVisualizacao?: boolean;
  idsEventosInscritos?: number[];
  idsEventosFavoritos?: number[];
  autenticado?: boolean;
}) {
  if (eventos.length === 0) return null;

  return (
    <section className="py-4">
      <h2 className="mb-6 text-2xl font-bold text-[#05479A]">
        Eventos relacionados
      </h2>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {eventos.map((evento) => (
          <EventoCard
            key={evento.id}
            id={evento.id}
            titulo={evento.titulo}
            categoria={evento.categoria}
            periodo={formatarPeriodoEvento(
              evento.dataHoraInicio,
              evento.dataHoraFim
            )}
            horario={formatarHorarioEvento(
              evento.dataHoraInicio,
              evento.dataHoraFim
            )}
            local={evento.local}
            imagem={evento.imagemCapa}
            somenteVisualizacao={somenteVisualizacao}
            inscrito={idsEventosInscritos.includes(evento.id)}
            favoritado={idsEventosFavoritos.includes(evento.id)}
            autenticado={autenticado}
          />
        ))}
      </div>
    </section>
  );
}