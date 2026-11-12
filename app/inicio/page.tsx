import { Suspense } from "react";
import { exigirPagina } from "@/lib/sessao";
import BotaoSair from "./botao-sair";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EventoCard from "@/components/eventos/EventoCard";
import FiltroEventos from "@/components/eventos/FiltroEventos";
import CategoriaEventos from "@/components/eventos/CategoriaEventos";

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
  const usuario = await exigirPagina();

  return (
    <>
      <Header usuario={usuario} />
      <main className="flex-1 bg-linear-to-b from-blue-200 to-white px-6 py-10 text-black">
        <section className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl font-bold">
              Eventos em destaque
            </h1>

            <FiltroEventos />
          </div>
            <CategoriaEventos />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((numero) => (
              <EventoCard
                key={numero}
                titulo={`Evento ${numero}`}
                categoria="Tecnologia"
                data="20/11/2026"
                horario="19h às 21h"
                local="Auditório Principal"
                imagem="/images/exemplo.jpg"
              />
            ))}
          </div>

          <div className="mt-8">
            <BotaoSair />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
