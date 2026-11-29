import Link from "next/link";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { dataAtualEvento } from "@/lib/limites-evento";
import { exigirPagina } from "@/lib/sessao";
import { listarInteresses } from "@/services/interesses";
import FormularioEvento from "./formulario-evento";

export default function NovoEventoPage() {
  return (
    <Suspense fallback={<p role="status" className="p-6">Carregando formulário...</p>}>
      <NovoEventoAutenticado />
    </Suspense>
  );
}

async function NovoEventoAutenticado() {
  const usuario = await exigirPagina(["organizador"]);
  const interesses = await listarInteresses();

  return (
    <>
      <Header usuario={usuario} />
      <main className="flex-1 bg-linear-to-b from-blue-50 via-slate-50 to-white px-4 py-8 text-slate-900 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <header className="mb-6">
            <Link
              href="/eventos/gerenciar"
              aria-label="Voltar para Meus eventos"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[#05479A] shadow-sm transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span aria-hidden="true">←</span>
              Meus eventos
            </Link>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Criar evento</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Preencha os dados do evento para enviá-lo à aprovação.
            </p>
          </header>
          <section aria-labelledby="dados-evento" className="rounded-2xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-9 sm:py-8">
            <h2 id="dados-evento" className="text-lg font-bold">Dados do evento</h2>
            <p className="mt-1 mb-6 text-sm text-slate-600">Todos os campos são obrigatórios.</p>
            <FormularioEvento hoje={dataAtualEvento()} interessesDisponiveis={interesses} />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
