import Link from "next/link";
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
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white px-4 py-8 text-black sm:py-12">
      <section className="mx-auto max-w-3xl rounded-2xl bg-slate-50 p-6 shadow-md sm:p-8">
        <Link href="/eventos/gerenciar" className="text-sm font-semibold text-[#05479A] hover:underline">
          Voltar aos eventos
        </Link>
        <h1 className="mt-4 text-2xl font-bold">Editar evento</h1>
        <p className="mt-1 mb-6 text-sm text-gray-600">
          {usuario.perfil === "administrador"
            ? "Alterações feitas pelo administrador não mudam o status do evento."
            : "Ao salvar, o evento volta para a análise do administrador e só fica público depois de aprovado."}
        </p>
        <FormularioEvento
          hoje={dataAtualEvento()}
          evento={busca.evento}
          interessesDisponiveis={interesses}
        />
      </section>
    </main>
  );
}