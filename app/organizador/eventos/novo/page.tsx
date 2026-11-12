import Link from "next/link";
import { Suspense } from "react";
import { dataAtualEvento } from "@/lib/limites-evento";
import { exigirPagina } from "@/lib/sessao";
import FormularioEvento from "./formulario-evento";

export default function NovoEventoPage() {
  return (
    <Suspense fallback={<p role="status" className="p-6">Carregando formulário...</p>}>
      <NovoEventoAutenticado />
    </Suspense>
  );
}

async function NovoEventoAutenticado() {
  await exigirPagina(["organizador"]);

  return (
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white px-4 py-8 text-black sm:py-12">
      <section className="mx-auto max-w-3xl rounded-2xl bg-slate-50 p-6 shadow-md sm:p-8">
        <Link href="/inicio" className="text-sm font-semibold text-[#05479A] hover:underline">
          Voltar ao início
        </Link>
        <h1 className="mt-4 text-2xl font-bold">Criar evento</h1>
        <p className="mt-1 mb-6 text-sm text-gray-600">
          Preencha os dados do evento para enviar à aprovação. Todos os campos são obrigatórios.
        </p>
        <FormularioEvento hoje={dataAtualEvento()} />
      </section>
    </main>
  );
}
