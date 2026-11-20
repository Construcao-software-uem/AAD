import { Suspense } from "react";
import Link from "next/link";
import { exigirPagina } from "@/lib/sessao";
import { listarSolicitacoesPendentes } from "@/services/organizadores";
import ListaSolicitacoes from "./lista-solicitacoes";

export default function AprovacaoOrganizadoresPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoAprovacao />
    </Suspense>
  );
}

function Carregando() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-b from-blue-200 to-white text-black p-6">
      <p className="text-sm text-gray-600">Carregando...</p>
    </main>
  );
}

async function ConteudoAprovacao() {
  await exigirPagina(["administrador"]);

  const pendentes = await listarSolicitacoesPendentes();
  const solicitacoes = pendentes.map((s) => ({
    id: s.id,
    nome: s.nome,
    email: s.email,
    cursos: s.cursos,
    tipo: s.tipo_organizador,
    entidade: s.nome_entidade,
    solicitadoEm: s.criado_em.toLocaleDateString("pt-BR"),
  }));

  return (
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white text-black p-6">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header>
          <Link href="/inicio" className="text-sm text-[#05479A] hover:underline">
            ← Voltar ao início
          </Link>
          <h1 className="mt-2 text-3xl font-bold">Aprovação de organizadores</h1>
          <p className="mt-2 text-sm text-gray-600">
            Solicitações pendentes de cadastro como organizador de eventos.
          </p>
        </header>

        <ListaSolicitacoes solicitacoes={solicitacoes} />
      </div>
    </main>
  );
}