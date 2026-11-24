import { Suspense } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Carregando from "@/components/Carregando";
import EventoCard from "@/components/eventos/EventoCard";
import { exigirPagina } from "@/lib/sessao";
import { listarFavoritosDoUsuario } from "@/services/favoritos";
import { listarIdsEventosInscritos } from "@/services/inscricoes";
import {
  formatarPeriodoEvento,
  formatarHorarioEvento,
} from "@/lib/formatacao-evento";

export default function MeusFavoritosPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoFavoritos />
    </Suspense>
  );
}

async function ConteudoFavoritos() {
  const usuario = await exigirPagina(["comum"]);

  const [favoritos, idsEventosInscritos] = await Promise.all([
    listarFavoritosDoUsuario(usuario.id),
    listarIdsEventosInscritos(usuario.id),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />

      <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
        <section className="mx-auto max-w-7xl space-y-6 px-6 py-10">
          <header>
            <Link
              href="/inicio"
              className="text-sm text-[#05479A] hover:underline"
            >
              ← Voltar ao início
            </Link>

            <h1 className="mt-2 text-3xl font-bold">
              Meus favoritos
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Acompanhe os eventos que você salvou.
            </p>
          </header>

          {favoritos.length === 0 ? (
            <div className="space-y-4 rounded-xl bg-slate-50 p-8 text-center shadow-sm">
              <p className="text-gray-600">
                Você ainda não possui eventos favoritos.
              </p>

              <Link
                href="/inicio"
                className="inline-block rounded-md bg-[#05479A] px-4 py-2 font-semibold text-white hover:brightness-90"
              >
                Explorar eventos
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {favoritos.map((evento) => (
                <EventoCard
                  key={evento.eventoId}
                  id={evento.eventoId}
                  titulo={evento.titulo}
                  categoria={evento.categoria}
                  periodo={formatarPeriodoEvento(
                    evento.dataHoraInicio.toISOString(),
                    evento.dataHoraFim.toISOString()
                  )}
                  horario={formatarHorarioEvento(
                    evento.dataHoraInicio.toISOString(),
                    evento.dataHoraFim.toISOString()
                  )}
                  local={evento.local}
                  imagem={evento.imagemCapa}
                  inscrito={idsEventosInscritos.includes(evento.eventoId)}
                  statusEvento={evento.statusEvento}
                  encerrado={evento.encerrado}
                  favoritado
                  autenticado
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}