import { Suspense } from "react";
import { obterUsuarioLogado } from "@/lib/sessao";
import Header from "@/components/Header";
import Recomendacoes from "@/components/eventos/Recomendacoes";
import Footer from "@/components/Footer";
import EventoCard from "@/components/eventos/EventoCard";
import FiltroEventos from "@/components/eventos/FiltroEventos";
import CategoriaEventos from "@/components/eventos/CategoriaEventos";
import CarrosselEventos from "@/components/eventos/CarrosselEventos";
import Carregando from "@/components/Carregando";
import { listarIdsEventosInscritos } from "@/services/inscricoes";

import { listarEventosPublicos } from "@/services/eventos";


export default function InicioPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<Carregando />}>
        <ConteudoInicio />
      </Suspense>
    </div>
  );
}

async function ConteudoInicio() {
  const usuario = await obterUsuarioLogado();

  const idsEventosInscritos =
    usuario?.perfil === "comum"
      ? await listarIdsEventosInscritos(usuario.id)
      : [];

  const eventos = await listarEventosPublicos();

  const somenteVisualizacao =
    usuario?.perfil === "organizador" ||
    usuario?.perfil === "administrador";

  return (
    <>
      <Header usuario={usuario} />

      <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
        <CarrosselEventos eventos={eventos} somenteVisualizacao={somenteVisualizacao} idsEventosInscritos={idsEventosInscritos}/>

        {usuario && (
          <section className="mx-auto max-w-7xl px-6 pt-10" aria-label="Sugestões de eventos">
            <Suspense fallback={<p role="status">Carregando sugestões...</p>}>
              <Recomendacoes usuarioId={usuario.id} somenteVisualizacao={somenteVisualizacao} />
            </Suspense>
          </section>
        )}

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
                  evento={evento}
                  somenteVisualizacao={somenteVisualizacao}
                  inscrito={idsEventosInscritos.includes(evento.id)}
                />
              ))
            )}
          </div>

        </section>
      </main>

      <Footer />
    </>
  );
}