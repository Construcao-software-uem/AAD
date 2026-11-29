import EventoCard from "@/components/eventos/EventoCard";
import { listarRecomendacoes } from "@/services/recomendacoes";

type Props = { usuarioId: number; idsEventosFavoritos: number[]; somenteVisualizacao: boolean };

export default async function Recomendacoes({ usuarioId, idsEventosFavoritos, somenteVisualizacao }: Props) {
  let resultado;
  try {
    resultado = await listarRecomendacoes(usuarioId);
  } catch (erro) {
    console.error("Falha ao carregar recomendações de eventos", erro);
    return <p role="alert">Não foi possível carregar as sugestões de eventos.</p>;
  }

  return (
    <>
      <h2 className="mb-6 text-2xl font-bold text-[#05479A]">
        {resultado.tipo === "recomendados" ? "Recomendados para você" : "Próximos eventos"}
      </h2>
      {resultado.eventos.length === 0 ? (
        <p className="text-sm text-gray-600">Nenhum evento disponível para sugerir no momento.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resultado.eventos.map((evento) => (
            <EventoCard
              key={evento.id}
              evento={evento}
              autenticado
              favoritado={idsEventosFavoritos.includes(evento.id)}
              temaSeguido={"temas" in evento ? evento.temas[0]?.nome : undefined}
              somenteVisualizacao={somenteVisualizacao}
            />
          ))}
        </div>
      )}
    </>
  );
}
