import LinkVoltar from "@/components/ui/LinkVoltar";
import { Suspense } from "react";
import Carregando from "@/components/Carregando";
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

      <main className="flex-1 text-foreground">
        <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
          <header>
            <LinkVoltar href="/inicio" texto="Voltar ao início" />
            <h1 className="mt-2 text-3xl font-bold">Meus amigos</h1>
            <p className="mt-2 text-sm text-text-muted">
              Encontre colegas, responda solicitações e acompanhe seus amigos.
            </p>
          </header>

          <PainelAmigos />
        </section>
      </main>

    </div>
  );
}
