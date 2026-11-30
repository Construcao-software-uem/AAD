import { Suspense } from "react";
import { obterUsuarioLogado } from "@/lib/sessao";
import Header from "@/components/Header";
import Recomendacoes from "@/components/eventos/Recomendacoes";
import Footer from "@/components/Footer";
import FiltroEventos from "@/components/eventos/FiltroEventos";
import CarrosselEventos from "@/components/eventos/CarrosselEventos";
import Carregando from "@/components/Carregando";
import BotaoLink from "@/components/ui/BotaoLink";
import { listarIdsEventosInscritos } from "@/services/inscricoes";
import { listarEventosPublicos } from "@/services/eventos";
import { listarIdsEventosFavoritos } from "@/services/favoritos";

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

  const idsEventosFavoritos = usuario?.perfil === "comum"
    ? await listarIdsEventosFavoritos(usuario.id)
    : [];

  const idsEventosInscritos = usuario?.perfil === "comum"
    ? await listarIdsEventosInscritos(usuario.id)
    : [];

  const eventos = await listarEventosPublicos();

  const somenteVisualizacao = usuario?.perfil === "organizador" || usuario?.perfil === "administrador";

  return (
    <>
      <Header usuario={usuario} />

      <main className="flex-1 text-foreground">
        <CarrosselEventos eventos={eventos} somenteVisualizacao={somenteVisualizacao} idsEventosInscritos={idsEventosInscritos} />

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl font-bold">Eventos em destaque</h1>

            {usuario?.perfil === "administrador" && (
              <BotaoLink href="/eventos/gerenciar" variante="secundario">
                Gerenciar eventos
              </BotaoLink>
            )}
          </div>

          <FiltroEventos
            eventosIniciais={eventos}
            idsEventosFavoritos={idsEventosFavoritos}
            autenticado={!!usuario}
            idsEventosInscritos={idsEventosInscritos}
            somenteVisualizacao={somenteVisualizacao}
          />
        </section>

        {usuario && (
          <section className="mx-auto max-w-7xl px-6 pb-10" aria-label="Sugestões de eventos">
            <Suspense fallback={<p role="status">Carregando sugestões...</p>}>
              <Recomendacoes idsEventosFavoritos={idsEventosFavoritos} usuarioId={usuario.id} somenteVisualizacao={somenteVisualizacao} />
            </Suspense>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}