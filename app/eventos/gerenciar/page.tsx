import Link from "next/link";
import { Suspense } from "react";
import { exigirPagina } from "@/lib/sessao";
import { ROTULOS_STATUS_EVENTO } from "@/lib/formatacao";
import { listarEventosParaGestao } from "@/services/eventos";
import ListaEventos from "./lista-eventos";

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
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white px-4 py-8 text-black sm:py-12">
      <section className="mx-auto max-w-3xl rounded-2xl bg-slate-50 p-6 shadow-md sm:p-8">
        <Link href="/inicio" className="text-sm font-semibold text-[#05479A] hover:underline">
          Voltar ao início
        </Link>
        <div className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">
              {administrador ? "Eventos da plataforma" : "Meus eventos"}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              {administrador
                ? "Edite, exclua ou cancele qualquer evento."
                : "Edite, exclua ou cancele os eventos que você criou."}
            </p>
          </div>
          {!administrador && (
            <Link
              href="/organizador/eventos/novo"
              className="inline-block rounded-md bg-[#05479A] px-4 py-2 font-semibold text-white hover:brightness-90"
            >
              Criar evento
            </Link>
          )}
        </div>

        {eventos.length === 0 ? (
          <p className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-gray-600">
            {administrador
              ? "Nenhum evento cadastrado na plataforma."
              : "Você ainda não criou nenhum evento. Use “Criar evento” para começar."}
          </p>
        ) : (
          <ListaEventos key={statusInicial} eventos={eventos} administrador={administrador} statusInicial={statusInicial} />
        )}
      </section>
    </main>
  );
}