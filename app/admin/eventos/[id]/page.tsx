import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirPagina } from "@/lib/sessao";
import { buscarEventoPorId } from "@/services/administracao";
import { lerId } from "@/lib/rotas";
import {
  CLASSES_STATUS_EVENTO,
  ROTULOS_STATUS_EVENTO,
  formatarDataHora,
} from "@/lib/formatacao";
import AcoesModeracao from "./acoes-moderacao";
import ExcluirEvento from "./excluir-evento";

type Props = { params: Promise<{ id: string }> };

export default function DetalheModeracaoPage({ params }: Props) {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoDetalhe params={params} />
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

async function ConteudoDetalhe({ params }: Props) {
  await exigirPagina(["administrador"]);

  const eventoId = lerId((await params).id);
  if (eventoId === null) notFound();

  const evento = await buscarEventoPorId(eventoId);
  if (!evento) notFound();

  return (
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white text-black p-6">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header>
          <Link href="/admin/eventos" className="text-sm text-[#05479A] hover:underline">
            ← Voltar para a lista
          </Link>
          <h1 className="mt-2 text-3xl font-bold">{evento.titulo}</h1>
          <span
            className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${CLASSES_STATUS_EVENTO[evento.status]}`}
          >
            {ROTULOS_STATUS_EVENTO[evento.status]}
          </span>
        </header>

        <div className="rounded-xl bg-slate-50 p-5 shadow-sm space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={evento.imagemCapa}
            alt={`Capa do evento ${evento.titulo}`}
            className="w-full max-h-72 rounded-xl object-cover"
          />

          <p className="text-sm whitespace-pre-line">{evento.descricao}</p>

          <div className="space-y-1 text-sm">
            <p>
              <span className="font-medium">Início:</span> {formatarDataHora(evento.dataHoraInicio)}
            </p>
            <p>
              <span className="font-medium">Término:</span> {formatarDataHora(evento.dataHoraFim)}
            </p>
            <p>
              <span className="font-medium">Local:</span> {evento.local}
            </p>
            <p>
              <span className="font-medium">Categoria:</span> {evento.categoria}
            </p>
            <p>
              <span className="font-medium">Capacidade:</span> {evento.capacidadeMaxima} vagas
            </p>
            <p>
              <span className="font-medium">Organizador:</span> {evento.organizadorNome} (
              {evento.organizadorEmail})
            </p>
          </div>
        </div>

        {evento.status === "pendente" ? (
          <AcoesModeracao eventoId={evento.id} />
        ) : (
          <div className="rounded-xl bg-slate-50 p-5 shadow-sm text-sm space-y-1">
            <p>Este evento já foi moderado ({ROTULOS_STATUS_EVENTO[evento.status].toLowerCase()}).</p>
            {evento.status === "rejeitado" && evento.motivoRejeicao && (
              <p>
                <span className="font-medium">Motivo da rejeição:</span> {evento.motivoRejeicao}
              </p>
            )}
          </div>
               )}

        <ExcluirEvento eventoId={evento.id} />
      </div>
    </main>
  );
}