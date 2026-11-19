import { Suspense } from "react";
import Link from "next/link";
import { exigirPagina } from "@/lib/sessao";
import {
  listarHistoricoModeracao,
  type RegistroModeracao,
} from "@/services/administracao";
import { formatarDataHora } from "@/lib/formatacao";

const ROTULOS_ACAO: Record<RegistroModeracao["acao"], string> = {
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
  editado: "Editado",
  excluido: "Excluído",
};

const CLASSES_ACAO: Record<RegistroModeracao["acao"], string> = {
  aprovado: "bg-green-100 text-green-800",
  rejeitado: "bg-red-100 text-red-800",
  editado: "bg-blue-100 text-blue-800",
  excluido: "bg-gray-200 text-gray-700",
};

export default function HistoricoModeracaoPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-linear-to-b from-blue-200 to-white text-black p-6">
          <p className="text-sm text-gray-600">Carregando...</p>
        </main>
      }
    >
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  await exigirPagina(["administrador"]);
  const registros = await listarHistoricoModeracao(20);

  return (
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white text-black p-6">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header>
          <Link href="/admin" className="text-sm text-[#05479A] hover:underline">
            ← Voltar ao painel
          </Link>
          <h1 className="mt-2 text-3xl font-bold">Histórico de moderação</h1>
          <p className="mt-2 text-sm text-gray-600">
            Últimas {registros.length} ações realizadas pelos administradores.
          </p>
        </header>

        {registros.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-gray-600 shadow-sm">
            Nenhuma ação de moderação registrada ainda.
          </p>
        ) : (
          <ul className="space-y-3">
            {registros.map((r) => (
              <li key={r.id} className="rounded-xl bg-slate-50 p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-semibold">{r.eventoTitulo}</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${CLASSES_ACAO[r.acao]}`}
                  >
                    {ROTULOS_ACAO[r.acao]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  Por {r.administradorNome} em {formatarDataHora(r.criadoEm)}
                </p>
                {r.motivo && (
                  <p className="mt-2 text-sm">
                    <span className="font-medium">Motivo:</span> {r.motivo}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}