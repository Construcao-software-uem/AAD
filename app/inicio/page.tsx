import { Suspense } from "react";
import Link from "next/link";
import { obterUsuarioLogado } from "@/lib/sessao";
import Header from "@/components/Header";
import Recomendacoes from "@/components/eventos/Recomendacoes";
import Footer from "@/components/Footer";
import FiltroEventos from "@/components/eventos/FiltroEventos";
import CarrosselEventos from "@/components/eventos/CarrosselEventos";
import Carregando from "@/components/Carregando";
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

  const idsEventosFavoritos =
    usuario?.perfil === "comum"
      ? await listarIdsEventosFavoritos(usuario.id)
      : [];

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
        <CarrosselEventos
          eventos={eventos}
          somenteVisualizacao={somenteVisualizacao}
          idsEventosInscritos={idsEventosInscritos}
        />

        {usuario && (
          <section className="mx-auto max-w-7xl px-6 pt-10" aria-label="Sugestões de eventos">
            <Suspense fallback={<p role="status">Carregando sugestões...</p>}>
              <Recomendacoes idsEventosFavoritos={idsEventosFavoritos} usuarioId={usuario.id} somenteVisualizacao={somenteVisualizacao} />
            </Suspense>
          </section>
        )}

        <section className="mx-auto max-w-7xl px-6 py-10">
          <h1 className="mb-6 text-3xl font-bold">Eventos em destaque</h1>
          <FiltroEventos
            eventosIniciais={eventos}
            idsEventosFavoritos={idsEventosFavoritos}
            autenticado={!!usuario}
            idsEventosInscritos={idsEventosInscritos}
            somenteVisualizacao={somenteVisualizacao}
          />

          {usuario?.perfil === "administrador" && (
            <Link
              href="/admin/organizadores"
              className="border border-[#05479A] text-[#05479A] rounded-md px-4 py-2 font-semibold transition hover:bg-blue-50"
            >
              Aprovar organizadores
            </Link>
          )}

          {(usuario?.perfil === "organizador" ||
            usuario?.perfil === "administrador") && (
              <Link
                href="/eventos/gerenciar"
                className="border border-[#05479A] text-[#05479A] rounded-md px-4 py-2 font-semibold transition hover:bg-blue-50"
              >
                Gerenciar eventos
              </Link>
            )}
        </section>
      </main>

      <Footer />
    </>
  );
}