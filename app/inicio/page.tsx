import { Suspense } from "react";
import Link from "next/link";
import { exigirPagina } from "@/lib/sessao";
import BotaoSair from "./botao-sair";

export default function InicioPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoInicio />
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

async function ConteudoInicio() {
  const usuario = await exigirPagina();

  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-b from-blue-200 to-white text-black p-6">
      <div className="w-full max-w-lg rounded-2xl bg-slate-50 p-8 shadow-md space-y-4">
        <h1 className="text-2xl font-bold">Olá, {usuario.nome}!</h1>
        <p className="text-sm text-gray-600">Perfil: {usuario.perfil}</p>
        <p className="text-sm">
          Página provisória. A listagem de eventos vai substituir esta tela.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          
          {usuario.perfil === "organizador" && (
            <>
              <Link
                href="/organizador/eventos"
                className="border border-[#05479A] text-[#05479A] rounded-md px-4 py-2 font-semibold transition hover:bg-blue-50"
              >
                Meus eventos
              </Link>
              <Link
                href="/organizador/eventos/novo"
                className="inline-block rounded-md bg-[#05479A] px-4 py-2 font-semibold text-white hover:brightness-90"
              >
                Criar evento
              </Link>
            </>
          )}
          
          {usuario.perfil === "administrador" && (
            <>
              <Link
                href="/admin/organizadores"
                className="border border-[#05479A] text-[#05479A] rounded-md px-4 py-2 font-semibold transition hover:bg-blue-50"
              >
                Aprovar organizadores
              </Link>
              <Link
                href="/admin/eventos"
                className="border border-[#05479A] text-[#05479A] rounded-md px-4 py-2 font-semibold transition hover:bg-blue-50"
              >
                Moderar eventos
              </Link>
            </>
          )}
          <BotaoSair />
        </div>
      </div>
    </main>
  );
}
