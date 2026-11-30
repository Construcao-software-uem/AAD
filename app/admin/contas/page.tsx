import LinkVoltar from "@/components/ui/LinkVoltar";
import { Suspense } from "react";
import Link from "next/link";
import Carregando from "@/components/Carregando";
import Header from "@/components/Header";
import { exigirPagina } from "@/lib/sessao";
import ListaContas from "./lista-contas";

type SearchParams = Promise<{ ordenacao?: string | string[]; filtro?: string | string[] }>;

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
  const filtro = parametros.filtro === "ativos" || parametros.filtro === "organizadores-aprovados"
    ? parametros.filtro
    : "";
  const titulo = filtro === "ativos" ? "Usuários ativos"
    : filtro === "organizadores-aprovados" ? "Organizadores aprovados" : "Gerenciar contas";

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />
      <main className="flex-1 px-4 py-8 sm:px-6 text-black">
        <div className="mx-auto w-full max-w-7xl space-y-8">
          <header>
            <LinkVoltar href="/admin" texto="Voltar ao painel" />
            <h1 className="mt-2 text-3xl font-bold">{titulo}</h1>
            <p className="mt-2 text-sm text-text-muted">
              Consulte os usuários cadastrados e a situação de cada conta.
            </p>
            {filtro && (
              <Link href="/admin/contas" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
                Ver todas as contas
              </Link>
            )}
          </header>

          <ListaContas key={filtro} filtro={filtro} ordenacaoInicial={ordenacao} administradorId={usuario.id} />
        </div>
      </main>
    </div>
  );
}
