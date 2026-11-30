import LinkVoltar from "@/components/ui/LinkVoltar";
import Header from "@/components/Header";
import { BOTAO_BASE, VARIANTES_BOTAO } from "@/lib/estilos-ui";
import Link from "next/link";
import { Suspense } from "react";
import { exigirPagina } from "@/lib/sessao";
import { ROTULOS_STATUS_EVENTO } from "@/lib/formatacao";
import { listarEventosParaGestao } from "@/services/eventos";
import ListaEventos from "./lista-eventos";
import { rotaInicialPorPerfil } from "@/lib/navegacao";

type SearchParams = Promise<{ status?: string | string[] }>;

export default function GerenciarEventosPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<p role="status" className="p-6">Carregando eventos...</p>}>
      <GerenciarEventosAutenticado searchParams={searchParams} />
    </Suspense>
  );
}

async function GerenciarEventosAutenticado({ searchParams }: { searchParams: SearchParams }) {
  const usuario = await exigirPagina(["organizador", "administrador"]);
  const eventos = await listarEventosParaGestao(usuario);
  const administrador = usuario.perfil === "administrador";
  const { status } = await searchParams;
  const statusInicial = typeof status === "string" && Object.hasOwn(ROTULOS_STATUS_EVENTO, status) ? status : "";

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />
      <main className="flex-1 px-4 py-8 sm:px-6 text-foreground">
        <section className="mx-auto w-full max-w-7xl">
          <LinkVoltar href={rotaInicialPorPerfil(usuario.perfil)} texto="Voltar ao painel" />
          <div className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold">
                {administrador ? "Eventos da plataforma" : "Meus eventos"}
              </h1>
              <p className="mt-1 text-sm text-text-muted">
                {administrador
                  ? "Edite, exclua ou cancele qualquer evento."
                  : "Edite, exclua ou cancele os eventos que você criou."}
              </p>
            </div>
            {!administrador && (
              <Link
                href="/organizador/eventos/novo"
                className={`${BOTAO_BASE} ${VARIANTES_BOTAO.primario}`}
              >
                Criar evento
              </Link>
            )}
          </div>

          {eventos.length === 0 ? (
            <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-text-muted">
              {administrador
                ? "Nenhum evento cadastrado na plataforma."
                : "Você ainda não criou nenhum evento. Use “Criar evento” para começar."}
            </p>
          ) : (
            <ListaEventos key={statusInicial} eventos={eventos} administrador={administrador} statusInicial={statusInicial} />
          )}
        </section>
      </main>
    </div>
  );
}