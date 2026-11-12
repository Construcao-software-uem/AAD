import { Suspense } from "react";
import Link from "next/link";
import { exigirPagina } from "@/lib/sessao";
import { listarEventosDoOrganizador } from "@/services/eventos";
import {
  CLASSES_STATUS_EVENTO,
  ROTULOS_STATUS_EVENTO,
  formatarDataHora,
} from "@/lib/formatacao";

export default function MeusEventosPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoMeusEventos />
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

async function ConteudoMeusEventos() {
  const usuario = await exigirPagina(["organizador"]);
  const eventos = await listarEventosDoOrganizador(usuario.id);

  return (
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white text-black p-6">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header>
          <Link href="/inicio" className="text-sm text-[#05479A] hover:underline">
            ← Voltar ao início
          </Link>
          <h1 className="mt-2 text-3xl font-bold">Meus eventos</h1>
          <p className="mt-2 text-sm text-gray-600">
            Eventos que você cadastrou e a situação de cada um.
          </p>
        </header>

        {eventos.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-gray-600 shadow-sm">
            Você ainda não cadastrou nenhum evento.
          </p>
        ) : (
          <ul className="space-y-4">
            {eventos.map((e) => (
              <li key={e.id} className="rounded-xl bg-slate-50 p-5 shadow-sm space-y-2 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-lg font-semibold">{e.titulo}</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${CLASSES_STATUS_EVENTO[e.status]}`}
                  >
                    {ROTULOS_STATUS_EVENTO[e.status]}
                  </span>
                </div>
                <p>
                  <span className="font-medium">Início:</span> {formatarDataHora(e.dataHoraInicio)}
                </p>
                <p>
                  <span className="font-medium">Categoria:</span> {e.categoria}
                </p>
                <p>
                  <span className="font-medium">Local:</span> {e.local}
                </p>
                {e.status === "rejeitado" && e.motivoRejeicao && (
                  <p className="rounded-md bg-red-100 p-3 text-red-800">
                    <span className="font-medium">Motivo da rejeição:</span> {e.motivoRejeicao}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}

        <Link
          href="/organizador/eventos/novo"
          className="inline-block rounded-md bg-[#05479A] px-4 py-2 font-semibold text-white hover:brightness-90"
        >
          Criar evento
        </Link>
      </div>
    </main>
  );
}