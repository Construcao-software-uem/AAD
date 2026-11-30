import LinkVoltar from "@/components/ui/LinkVoltar";
import { BOTAO_BASE, VARIANTES_BOTAO } from "@/lib/estilos-ui";
import { Suspense } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Carregando from "@/components/Carregando";
import CardInscricao from "@/components/inscricoes/CardInscricao";
import CardListaEspera from "@/components/inscricoes/CardListaEspera";
import { exigirPagina } from "@/lib/sessao";
import {
  listarInscricoesDoUsuario,
  listarListaEsperaDoUsuario,
} from "@/services/inscricoes";

export default function MinhasInscricoesPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoMinhasInscricoes />
    </Suspense>
  );
}

async function ConteudoMinhasInscricoes() {
  const usuario = await exigirPagina(["comum"]);
  const [inscricoes, listaEspera] = await Promise.all([
    listarInscricoesDoUsuario(usuario.id),
    listarListaEsperaDoUsuario(usuario.id),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />

      <main className="flex-1 text-foreground">
        <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
          <header>
            <LinkVoltar href="/inicio" texto="Voltar ao início" />

            <h1 className="mt-2 text-3xl font-bold">
              Minhas inscrições
            </h1>

            <p className="mt-2 text-sm text-text-muted">
              Gerencie suas inscrições em eventos acadêmicos.
            </p>
          </header>

          {inscricoes.length === 0 && listaEspera.length === 0 ? (
            <div className="space-y-4 rounded-xl bg-surface p-8 text-center shadow-sm">
              <p className="text-text-muted">
                Você não possui inscrições no momento.
              </p>

              <Link
                href="/inicio"
                className={`${BOTAO_BASE} ${VARIANTES_BOTAO.primario}`}
              >
                Explorar eventos
              </Link>
            </div>
          ) : (
            <>
              {inscricoes.length > 0 && (
                <ul className="space-y-4">
                  {inscricoes.map((inscricao) => (
                    <li key={inscricao.inscricaoId}>
                      <CardInscricao inscricao={inscricao} />
                    </li>
                  ))}
                </ul>
              )}

              {listaEspera.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold">Lista de espera</h2>

                  <ul className="space-y-4">
                    {listaEspera.map((entrada) => (
                      <li key={entrada.entradaId}>
                        <CardListaEspera entrada={entrada} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </section>
      </main>

    </div>
  );
}