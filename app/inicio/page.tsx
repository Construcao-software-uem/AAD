import { Suspense } from "react";
import { obterUsuarioLogado } from "@/lib/sessao";
import BotaoSair from "./botao-sair";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EventoCard from "@/components/eventos/EventoCard";
import FiltroEventos from "@/components/eventos/FiltroEventos";
import CategoriaEventos from "@/components/eventos/CategoriaEventos";
import CarrosselEventos from "@/components/eventos/CarrosselEventos";
import { listarEventosPublicos } from "@/services/eventos";
import {
  formatarPeriodoEvento,
  formatarHorarioEvento,
} from "@/lib/formatacao-evento";

export default function InicioPage() {
  return (
    <div className="min-h-screen flex flex-col">

      <Suspense fallback={<Carregando />}>
        <ConteudoInicio />
      </Suspense>
    </div>
  );
}

function Carregando() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-b from-blue-200 to-white text-black p-6">
      <p className="text-sm text-gray-600">Carregando...</p>
    </main>
  );
}

async function ConteudoInicio() {
  const usuario = await obterUsuarioLogado();
  const eventos = await listarEventosPublicos();

  return (
    <>
      <Header usuario={usuario} />
      <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
        <CarrosselEventos eventos={eventos} />
        <section className="mx-auto max-w-7xl px-6 py-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl font-bold">
              Eventos em destaque
            </h1>

            <FiltroEventos />
          </div>
          <CategoriaEventos />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {eventos.length === 0 ? (
              <p className="col-span-full text-sm text-gray-600">
                Nenhum evento disponível no momento.
              </p>
            ) : (
              eventos.map((evento) => (
                <EventoCard
                  key={evento.id}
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
                />
              ))
            )}
          </div>

          <div className="mt-8">
            {usuario && (
              <div className="mt-8">
                <BotaoSair />
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
