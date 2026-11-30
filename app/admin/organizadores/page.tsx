import LinkVoltar from "@/components/ui/LinkVoltar";
import Header from "@/components/Header";
import { Suspense } from "react";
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
    <main className="min-h-screen flex items-center justify-center text-black p-6">
      <p className="text-sm text-text-muted">Carregando...</p>
    </main>
  );
}

async function ConteudoAprovacao() {
  const usuario = await exigirPagina(["administrador"]);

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
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />
      <main className="flex-1 px-4 py-8 sm:px-6 text-foreground">
        <div className="mx-auto w-full max-w-7xl space-y-6">
          <header>
            <LinkVoltar href="/admin" texto="Voltar ao painel" />
            <h1 className="mt-2 text-3xl font-bold">Aprovação de organizadores</h1>
            <p className="mt-2 text-sm text-text-muted">
              Solicitações pendentes de cadastro como organizador de eventos.
            </p>
          </header>

          <ListaSolicitacoes solicitacoes={solicitacoes} />
        </div>
      </main>
    </div>
  );
}