import { Suspense } from "react";
import Link from "next/link";
import { exigirPagina } from "@/lib/sessao";
import { obterMetricasPlataforma } from "@/services/administracao";

export default function PainelAdminPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-linear-to-b from-blue-200 to-white text-black p-6">
          <p className="text-sm text-gray-600">Carregando...</p>
        </main>
      }
    >
      <ConteudoPainel />
    </Suspense>
  );
}

async function ConteudoPainel() {
  await exigirPagina(["administrador"]);
  const m = await obterMetricasPlataforma();

  const cartoes = [
    { rotulo: "Eventos ativos", valor: m.eventosAtivos },
    { rotulo: "Total de usuários", valor: m.totalUsuarios },
    { rotulo: "Eventos pendentes", valor: m.eventosPendentes, href: "/admin/eventos" },
  ];

  const classeBotao =
    "inline-block rounded-md bg-[#05479A] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-90";

  return (
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white text-black p-6">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header>
          <Link href="/inicio" className="text-sm text-[#05479A] hover:underline">
            ← Voltar ao início
          </Link>
          <h1 className="mt-2 text-3xl font-bold">Painel da plataforma</h1>
          <p className="mt-2 text-sm text-gray-600">Visão geral da atividade.</p>
        </header>

        <ul className="grid gap-4 sm:grid-cols-3">
          {cartoes.map((c) => {
            const conteudo = (
              <>
                <p className="text-sm text-gray-600">{c.rotulo}</p>
                <p className="mt-1 text-4xl font-bold text-[#05479A]">{c.valor}</p>
              </>
            );
            return (
              <li key={c.rotulo} className="rounded-xl bg-slate-50 p-5 shadow-sm">
                {c.href ? (
                  <Link href={c.href} className="block hover:underline">
                    {conteudo}
                  </Link>
                ) : (
                  conteudo
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap gap-3">
          <Link href="/admin/todos-os-eventos" className={classeBotao}>
            Ver todos os eventos
          </Link>
          <Link href="/admin/historico" className={classeBotao}>
            Histórico de moderação
          </Link>
        </div>
      </div>
    </main>
  );
}