import LinkVoltar from "@/components/ui/LinkVoltar";
import { Suspense } from "react";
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
      <main className="flex-1 px-4 py-8 sm:px-6 text-foreground">
        <div className="mx-auto max-w-4xl">
          <header className="mb-6">
            <LinkVoltar href="/eventos/gerenciar" texto="Voltar aos eventos" />
            <h1 className="mt-2 text-3xl font-bold">Criar evento</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Preencha os dados do evento para enviá-lo à aprovação.
            </p>
          </header>
          <section aria-labelledby="dados-evento" className="rounded-2xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-9 sm:py-8">
            <h2 id="dados-evento" className="text-lg font-semibold">Dados do evento</h2>
            <p className="mt-1 mb-6 text-sm text-slate-600">Todos os campos são obrigatórios.</p>
            <FormularioEvento hoje={dataAtualEvento()} interessesDisponiveis={interesses} />
          </section>
        </div>
      </main>
    </>
  );
}
