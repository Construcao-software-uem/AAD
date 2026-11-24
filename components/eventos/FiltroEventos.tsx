"use client";

import { useEffect, useState } from "react";
import ControlesFiltroEventos from "@/components/eventos/ControlesFiltroEventos";
import { FILTROS_EVENTOS_VAZIOS, opcoesDosEventos } from "@/lib/filtros-eventos";
import EventoCard from "@/components/eventos/EventoCard";
import { formatarHorarioEvento, formatarPeriodoEvento } from "@/lib/formatacao-evento";
import { periodoInvertido, SITUACOES_EVENTOS } from "@/lib/limites-evento";
import type { EventoPublico } from "@/types/evento";

const acao = "font-semibold text-[#05479A] underline underline-offset-4";

type Props = {
  eventosIniciais: EventoPublico[];
  idsEventosInscritos: number[];
  idsEventosFavoritos: number[];
  autenticado: boolean;
  somenteVisualizacao: boolean;
};

export default function FiltroEventos({ eventosIniciais, idsEventosInscritos, idsEventosFavoritos, autenticado, somenteVisualizacao }: Props) {
  const [filtros, setFiltros] = useState(FILTROS_EVENTOS_VAZIOS);
  const [tentativa, setTentativa] = useState(0);
  const [resultado, setResultado] = useState<EventoPublico[] | null>();
  const organizadores = opcoesDosEventos(eventosIniciais.map((evento) => evento.nomeOrganizador));

  const params = new URLSearchParams();
  for (const [nome, valor] of Object.entries(filtros)) {
    if (valor) params.set(nome, valor);
  }
  const consulta = params.toString();
  const periodoInvalido = periodoInvertido(filtros.de, filtros.ate);
  const eventos = consulta ? resultado : eventosIniciais;

  useEffect(() => {
    if (!consulta || periodoInvalido) return;

    const controle = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const resposta = await fetch(`/api/eventos?${consulta}`, { signal: controle.signal });
        if (!resposta.ok) throw new Error("Falha na consulta");
        const encontrados: EventoPublico[] = await resposta.json();
        if (!controle.signal.aborted) setResultado(encontrados);
      } catch {
        if (!controle.signal.aborted) setResultado(null);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controle.abort();
    };
  }, [consulta, tentativa, periodoInvalido]);

  function alterar(nome: keyof typeof FILTROS_EVENTOS_VAZIOS, valor: string) {
    if (filtros[nome] === valor) return;
    setResultado(undefined);
    setFiltros((atuais) => ({ ...atuais, [nome]: valor }));
  }

  return (
    <>
      <ControlesFiltroEventos
        filtros={filtros}
        alterar={alterar}
        limpar={() => {
          setResultado(undefined);
          setFiltros(FILTROS_EVENTOS_VAZIOS);
        }}
        organizadores={organizadores}
        categorias={eventosIniciais.map((evento) => evento.categoria)}
        situacoes={SITUACOES_EVENTOS}
      />

      {periodoInvalido ? (
        <p role="alert">A data final deve ser igual ou posterior à data inicial.</p>
      ) : eventos === undefined ? (
        <p role="status">Carregando eventos…</p>
      ) : eventos === null ? (
        <div>
          <p role="alert">Não foi possível carregar os eventos.</p>
          <button type="button" className={acao} onClick={() => {
            setResultado(undefined);
            setTentativa((atual) => atual + 1);
          }}>
            Tentar novamente
          </button>
        </div>
      ) : eventos.length === 0 ? (
        <p role="status">Nenhum evento encontrado</p>
      ) : (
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
      )}
    </>
  );
}
