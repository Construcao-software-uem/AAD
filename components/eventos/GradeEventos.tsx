import EventoCard from "@/components/eventos/EventoCard";
import type { EventoPublico } from "@/types/evento";

type GradeEventosProps = {
  eventos: EventoPublico[];
  somenteVisualizacao: boolean;
  idsEventosInscritos: number[];
  idsEventosFavoritos: number[];
  autenticado: boolean;
  mensagemVazia: string;
};

export default function GradeEventos({
  eventos,
  somenteVisualizacao,
  idsEventosInscritos,
  idsEventosFavoritos,
  autenticado,
  mensagemVazia,
}: GradeEventosProps) {
  if (eventos.length === 0) {
    return <p className="text-sm text-text-muted">{mensagemVazia}</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {eventos.map((evento) => (
        <EventoCard
          key={evento.id}
          evento={evento}
          somenteVisualizacao={somenteVisualizacao}
          inscrito={idsEventosInscritos.includes(evento.id)}
          favoritado={idsEventosFavoritos.includes(evento.id)}
          autenticado={autenticado}
        />
      ))}
    </div>
  );
}
