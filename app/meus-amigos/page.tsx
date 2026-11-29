import { Suspense } from "react";
import Link from "next/link";
import Carregando from "@/components/Carregando";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { exigirPagina } from "@/lib/sessao";
import PainelAmigos from "./painel-amigos";

export default function MeusAmigosPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoAmigos />
    </Suspense>
  );
}

async function ConteudoAmigos() {
  const usuario = await exigirPagina(["comum"]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />

      <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
        <section className="mx-auto max-w-3xl space-y-6 px-6 py-10">
          <header>
            <Link href="/inicio" className="text-sm text-[#05479A] hover:underline">
              ← Voltar ao início
            </Link>
            <h1 className="mt-2 text-3xl font-bold">Meus amigos</h1>
            <p className="mt-2 text-sm text-gray-600">
              Encontre colegas, responda solicitações e acompanhe seus amigos.
            </p>
          </header>

          <PainelAmigos />
        </section>
      </main>

      <Footer />
    </div>
  );
}
