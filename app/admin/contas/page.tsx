import { Suspense } from "react";
import Link from "next/link";
import Carregando from "@/components/Carregando";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { exigirPagina } from "@/lib/sessao";
import ListaContas from "./lista-contas";

type SearchParams = Promise<{ ordenacao?: string | string[] }>;

export default function ContasPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoContas searchParams={searchParams} />
    </Suspense>
  );
}

async function ConteudoContas({ searchParams }: { searchParams: SearchParams }) {
  const usuario = await exigirPagina(["administrador"]);
  const parametros = await searchParams;
  const ordenacao = typeof parametros.ordenacao === "string" ? parametros.ordenacao : "recentes";

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />
      <main className="flex-1 bg-linear-to-b from-blue-100 via-slate-50 to-white px-6 py-10 text-black">
        <div className="mx-auto w-full max-w-6xl space-y-8">
          <header>
            <Link href="/admin" className="inline-flex rounded-lg text-sm font-medium text-[#05479A] hover:underline">
              ← Voltar ao painel
            </Link>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Gerenciar contas</h1>
            <p className="mt-2 text-sm text-gray-600">
              Consulte os usuários cadastrados e a situação de cada conta.
            </p>
          </header>

          <ListaContas ordenacaoInicial={ordenacao} administradorId={usuario.id} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
