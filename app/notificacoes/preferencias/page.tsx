import { Suspense } from "react";
import Link from "next/link";
import Carregando from "@/components/Carregando";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { exigirPagina } from "@/lib/sessao";
import { listarPreferenciasNotificacao } from "@/services/preferencias-notificacao";
import FormularioPreferencias from "./formulario-preferencias";

export default function PreferenciasNotificacaoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<Carregando />}>
        <ConteudoPreferencias />
      </Suspense>
    </div>
  );
}

async function ConteudoPreferencias() {
  const usuario = await exigirPagina(["comum"]);
  const preferencias = await listarPreferenciasNotificacao(usuario.id);

  return (
    <>
      <Header usuario={usuario} />
      <main className="flex-1 bg-linear-to-b from-blue-100 via-slate-50 to-white px-6 py-10 text-black">
        <div className="mx-auto w-full max-w-3xl space-y-8">
          <header>
            <Link href="/notificacoes" className="inline-flex rounded-lg text-sm font-medium text-[#05479A] hover:underline">
              ← Voltar às notificações
            </Link>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Preferências de notificação
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Escolha quais avisos personalizados você quer receber e se eles também chegam por e-mail.
              Avisos sobre seus eventos, inscrições e sua conta são sempre enviados.
            </p>
          </header>

          <FormularioPreferencias preferenciasIniciais={preferencias} />
        </div>
      </main>
      <Footer />
    </>
  );
}
