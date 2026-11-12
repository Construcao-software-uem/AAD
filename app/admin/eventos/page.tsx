import { Suspense } from "react";
import Link from "next/link";
import { exigirPagina } from "@/lib/sessao";
import { listarEventosPendentes } from "@/services/administracao";
import { formatarDataHora } from "@/lib/formatacao";

export default function ModeracaoEventosPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoModeracao />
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

async function ConteudoModeracao() {
  await exigirPagina(["administrador"]);

  const eventos = await listarEventosPendentes();

  return (
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white text-black p-6">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header>
          <Link href="/inicio" className="text-sm text-[#05479A] hover:underline">
            ← Voltar ao início
          </Link>
          <h1 className="mt-2 text-3xl font-bold">Moderação de eventos</h1>
          <p className="mt-2 text-sm text-gray-600">Eventos pendentes de aprovação.</p>
        </header>

        {eventos.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-gray-600 shadow-sm">
            Nenhum evento pendente de aprovação.
          </p>
        ) : (
          <ul className="space-y-4">
            {eventos.map((e) => (
              <li
                key={e.id}
                className="rounded-xl bg-slate-50 p-5 shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 text-sm">
                  <p className="text-lg font-semibold">{e.titulo}</p>
                  <p className="text-gray-600">Organizador: {e.organizadorNome}</p>
                  <p>
                    <span className="font-medium">Início:</span> {formatarDataHora(e.dataHoraInicio)}
                  </p>
                  <p>
                    <span className="font-medium">Categoria:</span> {e.categoria}
                  </p>
                  <p>
                    <span className="font-medium">Local:</span> {e.local}
                  </p>
                </div>

                <Link
                  href={`/admin/eventos/${e.id}`}
                  className="shrink-0 bg-[#05479A] text-white rounded-md px-4 py-2 font-semibold text-center transition hover:brightness-90"
                >
                  Analisar
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}