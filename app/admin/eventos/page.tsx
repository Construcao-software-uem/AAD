import { classesBotao } from "@/lib/estilos-ui";
import LinkVoltar from "@/components/ui/LinkVoltar";
import Header from "@/components/Header";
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
    <main className="min-h-screen flex items-center justify-center text-black p-6">
      <p className="text-sm text-text-muted">Carregando...</p>
    </main>
  );
}

async function ConteudoModeracao() {
  const usuario = await exigirPagina(["administrador"]);

  const eventos = await listarEventosPendentes();

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />
      <main className="flex-1 px-4 py-8 sm:px-6 text-foreground">
        <div className="mx-auto w-full max-w-7xl space-y-6">
          <header>
            <LinkVoltar href="/admin" texto="Voltar ao painel" />
            <h1 className="mt-2 text-3xl font-bold">Moderação de eventos</h1>
            <p className="mt-2 text-sm text-text-muted">Eventos pendentes de aprovação.</p>
          </header>

          {eventos.length === 0 ? (
            <p className="rounded-xl bg-surface p-6 text-center text-text-muted shadow-sm">
              Nenhum evento pendente de aprovação.
            </p>
          ) : (
            <ul className="space-y-4">
              {eventos.map((e) => (
                <li
                  key={e.id}
                  className="rounded-xl bg-surface p-5 shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-sm">
                    <p className="text-lg font-semibold">{e.titulo}</p>
                    <p className="text-text-muted">Organizador: {e.organizadorNome}</p>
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
                    className={`${classesBotao("primario")} shrink-0`}
                  >
                    Analisar
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}