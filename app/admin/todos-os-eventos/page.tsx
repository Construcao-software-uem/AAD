import LinkVoltar from "@/components/ui/LinkVoltar";
import Header from "@/components/Header";
import { BOTAO_BASE, VARIANTES_BOTAO } from "@/lib/estilos-ui";
import { Suspense } from "react";
import Link from "next/link";
import { exigirPagina } from "@/lib/sessao";
import {
  listarOpcoesEventosAdmin,
  listarTodosEventos,
} from "@/services/administracao";
import {
  CLASSES_STATUS_EVENTO,
  ROTULOS_STATUS_EVENTO,
  formatarDataHora,
} from "@/lib/formatacao";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function primeiro(valor: string | string[] | undefined): string {
  return (Array.isArray(valor) ? valor[0] : valor)?.trim() ?? "";
}

export default function TodosOsEventosPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center text-black p-6">
          <p className="text-sm text-text-muted">Carregando...</p>
        </main>
      }
    >
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: { searchParams: SearchParams }) {
  const usuario = await exigirPagina(["administrador"]);

  const params = await searchParams;
  const status = primeiro(params.status);
  const categoria = primeiro(params.categoria);
  const busca = primeiro(params.busca);

  const [eventos, { categorias, statusDisponiveis }] = await Promise.all([
    listarTodosEventos({ status, categoria, busca }),
    listarOpcoesEventosAdmin(),
  ]);

  const temFiltro = Boolean(status || categoria || busca);
  const statusDoIndicador = status === "aprovado" && !statusDisponiveis.includes("aprovado");
  const campo = "mt-1 w-full rounded-md border border-border-default bg-white px-3 py-2 text-sm";

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />
      <main className="flex-1 px-4 py-8 sm:px-6 text-foreground">
        <div className="mx-auto w-full max-w-7xl space-y-6">
          <header>
            <LinkVoltar href="/admin" texto="Voltar ao painel" />
            <h1 className="mt-2 text-3xl font-bold">Todos os eventos</h1>
            <p className="mt-2 text-sm text-text-muted">
              Eventos de qualquer status ({eventos.length}{" "}
              {eventos.length === 1 ? "resultado" : "resultados"}).
            </p>
          </header>

          <form
            method="get"
            className="grid gap-4 rounded-xl bg-surface p-5 shadow-sm sm:grid-cols-4"
          >
            <label className="text-sm font-medium sm:col-span-1">
              Buscar eventos
              <input type="search" name="busca" placeholder="Título, descrição, organizador ou local" defaultValue={busca} className={campo} />
            </label>

            <label className="text-sm font-medium">
              Status
              <select name="status" defaultValue={status} className={campo}>
                <option value="">Todos</option>
                {statusDoIndicador && <option value="aprovado">{ROTULOS_STATUS_EVENTO.aprovado}</option>}
                {statusDisponiveis.map((s) => (
                  <option key={s} value={s}>
                    {ROTULOS_STATUS_EVENTO[s]}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Categoria
              <select name="categoria" defaultValue={categoria} className={campo}>
                <option value="">Todas</option>
                {categorias.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                className={`${BOTAO_BASE} ${VARIANTES_BOTAO.primario}`}
              >
                Filtrar
              </button>
              {temFiltro && (
                <Link
                  href="/admin/todos-os-eventos"
                  className="px-2 py-2 text-sm text-primary hover:underline"
                >
                  Limpar
                </Link>
              )}
            </div>
          </form>

          {eventos.length === 0 ? (
            <p className="rounded-xl bg-surface p-6 text-center text-text-muted shadow-sm">
              Nenhum dado encontrado para os critérios selecionados.
            </p>
          ) : (
            <ul className="space-y-4">
              {eventos.map((e) => (
                <li key={e.id} className="rounded-xl bg-surface p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-lg font-semibold">{e.titulo}</p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${CLASSES_STATUS_EVENTO[e.status]}`}
                    >
                      {ROTULOS_STATUS_EVENTO[e.status]}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1 text-sm">
                    <p className="text-text-muted">Organizador: {e.organizadorNome}</p>
                    <p>
                      <span className="font-medium">Início:</span>{" "}
                      {formatarDataHora(e.dataHoraInicio)}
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
                    className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
                  >
                    Ver detalhes e gerenciar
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