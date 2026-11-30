import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { exigirPagina } from "@/lib/sessao";
import { buscarEventoParaEdicao } from "@/services/eventos";
import CardIndicador from "@/components/gestao/CardIndicador";
import { listarInscritos, listarInscritosConfirmados } from "@/services/inscricoes";
import { pool } from "@/lib/db";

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

  const cliente = await pool.connect();

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [busca, inscricoes, inscricoesConfirmados] = await Promise.all([
    buscarEventoParaEdicao(id, usuario),
    listarInscritos(cliente, id),
    listarInscritosConfirmados(cliente, id),
  ]);
  if (busca.tipo === "nao-encontrado") notFound();
  if (busca.tipo === "acesso-negado") redirect("/inicio");
  // Evento cancelado não pode mais ser editado.
  if (busca.evento.status === "cancelado") redirect("/eventos/gerenciar");

  let total = 0;
  let confirmados = 0;
  let pendentes = 0;

  inscricoes.forEach(inscricao => {
    total += 1;
    if (inscricoesConfirmados.includes(inscricao)) {
      confirmados += 1;
    } else {
      pendentes += 1;
    }
  });

  cliente.release();

  const taxaConversao = total === 0 ? 100 : (total - pendentes) / total * 100;

  return (
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white px-4 py-8 text-black sm:py-12">
      <section className="mx-auto max-w-3xl rounded-2xl bg-slate-50 p-6 shadow-md sm:p-8">
        <Link href="/eventos/gerenciar" className="text-sm font-semibold text-[#05479A] hover:underline">
          Voltar aos eventos
        </Link>
        <h1 className="mt-4 text-2xl font-bold">Estatísticas do evento &quot;{busca.evento.titulo}&quot;</h1>
        <p className="mt-1 mb-6 text-sm text-gray-600">
          Visualize todas as informações aqui.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <CardIndicador
            titulo="Total de inscrições"
            valor={total}
            icone="/icons/calendar.svg"
          />

          <CardIndicador
            titulo="Confirmados"
            valor={confirmados}
            icone="/icons/check.svg"
            variante="verde"
          />

          <CardIndicador
            titulo="Pendentes"
            valor={pendentes}
            icone="/icons/clock.svg"
            variante="amarelo"
          />

          <CardIndicador
            titulo="Taxa de conversão"
            valor={taxaConversao}
            icone="/icons/lock.svg"
            porcentagem
          />
        </div>
      </section>
    </main>
  );
}
