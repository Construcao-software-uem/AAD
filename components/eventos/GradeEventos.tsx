import EventoCard from "@/components/eventos/EventoCard";
import {
  formatarPeriodoEvento,
  formatarHorarioEvento,
} from "@/lib/formatacao-evento";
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
    return <p className="text-sm text-gray-600">{mensagemVazia}</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {eventos.map((evento) => (
        <EventoCard
          key={evento.id}
          id={evento.id}
          titulo={evento.titulo}
          categoria={evento.categoria}
          periodo={formatarPeriodoEvento(evento.dataHoraInicio, evento.dataHoraFim)}
          horario={formatarHorarioEvento(evento.dataHoraInicio, evento.dataHoraFim)}
          local={evento.local}
          imagem={evento.imagemCapa}
          somenteVisualizacao={somenteVisualizacao}
          inscrito={idsEventosInscritos.includes(evento.id)}
          favoritado={idsEventosFavoritos.includes(evento.id)}
          autenticado={autenticado}
        />
      ))}
    </div>
  );
}
