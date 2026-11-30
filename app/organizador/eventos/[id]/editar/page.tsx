import LinkVoltar from "@/components/ui/LinkVoltar";
import Header from "@/components/Header";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { dataAtualEvento } from "@/lib/limites-evento";
import { exigirPagina } from "@/lib/sessao";
import { buscarEventoParaEdicao } from "@/services/eventos";
import { listarInteresses } from "@/services/interesses";
import FormularioEvento from "../../novo/formulario-evento";

type Props = { params: Promise<{ id: string }> };

export default function EditarEventoPage({ params }: Props) {
  return (
    <Suspense fallback={<p role="status" className="p-6">Carregando evento...</p>}>
      <EditarEventoAutenticado params={params} />
    </Suspense>
  );
}

async function EditarEventoAutenticado({ params }: Props) {
  const usuario = await exigirPagina(["organizador", "administrador"]);

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [busca, interesses] = await Promise.all([
    buscarEventoParaEdicao(id, usuario),
    listarInteresses(),
  ]);

  if (busca.tipo === "nao-encontrado") notFound();
  if (busca.tipo === "acesso-negado") redirect("/inicio");

  // Evento cancelado não pode mais ser editado.
  if (busca.evento.status === "cancelado") redirect("/eventos/gerenciar");

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />

      <main className="flex-1 px-4 py-8 sm:px-6 text-foreground">
        <div className="mx-auto max-w-4xl">
          <header className="mb-6">
            <LinkVoltar href="/eventos/gerenciar" texto="Voltar aos eventos" />

            <h1 className="mt-2 text-3xl font-bold">Editar evento</h1>

            <p className="mt-2 text-sm text-text-muted">
              {usuario.perfil === "administrador"
                ? "Alterações feitas pelo administrador não mudam o status do evento."
                : "Ao salvar, o evento volta para a análise do administrador e só fica público depois de aprovado."}
            </p>
          </header>

          <section aria-label="Dados do evento" className="rounded-2xl border border-border-default bg-surface px-5 py-6 shadow-sm sm:px-9 sm:py-8">
            <FormularioEvento hoje={dataAtualEvento()} evento={busca.evento} interessesDisponiveis={interesses} />
          </section>
        </div>
      </main>
    </div>
  );
}