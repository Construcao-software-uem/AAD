import LinkVoltar from "@/components/ui/LinkVoltar";
import { BOTAO_BASE, VARIANTES_BOTAO } from "@/lib/estilos-ui";
import { Suspense } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Carregando from "@/components/Carregando";
import EventoCard from "@/components/eventos/EventoCard";
import { exigirPagina } from "@/lib/sessao";
import { listarFavoritosDoUsuario } from "@/services/favoritos";
import { listarIdsEventosInscritos } from "@/services/inscricoes";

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

      <main className="flex-1 text-foreground">
        <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
          <header>
            <LinkVoltar href="/inicio" texto="Voltar ao início" />

            <h1 className="mt-2 text-3xl font-bold">
              Meus favoritos
            </h1>

            <p className="mt-2 text-sm text-text-muted">
              Acompanhe os eventos que você salvou.
            </p>
          </header>

          {favoritos.length === 0 ? (
            <div className="space-y-4 rounded-xl bg-surface p-8 text-center shadow-sm">
              <p className="text-text-muted">
                Você ainda não possui eventos favoritos.
              </p>

              <Link
                href="/inicio"
                className={`${BOTAO_BASE} ${VARIANTES_BOTAO.primario}`}
              >
                Explorar eventos
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {favoritos.map((evento) => (
                <EventoCard
                  key={evento.eventoId}
                  evento={{ ...evento, id: evento.eventoId,
                    dataHoraInicio: evento.dataHoraInicio,
                    dataHoraFim: evento.dataHoraFim }}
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

    </div>
  );
}