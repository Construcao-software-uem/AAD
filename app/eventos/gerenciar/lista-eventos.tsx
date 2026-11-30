"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ControlesFiltroEventos from "@/components/eventos/ControlesFiltroEventos";
import { FILTROS_EVENTOS_VAZIOS, normalizarTextoBusca, opcoesDosEventos, separarTermosBusca } from "@/lib/filtros-eventos";
import { CLASSES_STATUS_EVENTO, ROTULOS_STATUS_EVENTO } from "@/lib/formatacao";
import { periodoInvertido } from "@/lib/limites-evento";
import type { EventoGestao, StatusEvento } from "@/types/evento";

type Acao = { tipo: "excluir" | "cancelar"; evento: EventoGestao };
type Retorno = { sucesso: boolean; titulo?: string; mensagem: string };

// "2026-11-20T14:00" -> "20/11/2026 às 14:00" (sem passar por Date, para não mexer no fuso)
function formatarInicio(inicio: string) {
  const [data = "", hora = ""] = inicio.split("T");
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano} às ${hora}`;
}

export default function ListaEventos({
  eventos,
  administrador,
  statusInicial,
}: {
  eventos: EventoGestao[];
  administrador: boolean;
  statusInicial: string;
}) {
  const router = useRouter();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [acao, setAcao] = useState<Acao>();
  const [retorno, setRetorno] = useState<Retorno>();
  const [enviando, setEnviando] = useState(false);

  const [filtros, setFiltros] = useState({ ...FILTROS_EVENTOS_VAZIOS, situacao: statusInicial });
  const statusDisponiveis = new Set(eventos.map((evento) => evento.status));
  if (statusInicial) statusDisponiveis.add(statusInicial);
  const periodoInvalido = periodoInvertido(filtros.de, filtros.ate);
  const termos = separarTermosBusca(filtros.busca);
  const eventosFiltrados = eventos.filter((evento) => {
    const texto = normalizarTextoBusca([evento.titulo, evento.descricao, evento.local, evento.categoria,
      evento.organizador_nome, evento.organizador_responsavel].join(" "));

    return (
      (!filtros.categoria || evento.categoria === filtros.categoria) &&
      (!filtros.situacao || evento.status === filtros.situacao) &&
      (!administrador || !filtros.organizador || evento.organizador_nome === filtros.organizador) &&
      (!filtros.de || evento.fim > `${filtros.de}T00:00:00`) &&
      (!filtros.ate || evento.inicio.slice(0, 10) <= filtros.ate) &&
      termos.every((termo) => texto.includes(termo))
    );
  });

  useEffect(() => {
    if (acao && !dialogo.current?.open) dialogo.current?.showModal();
  }, [acao]);

  async function confirmar() {
    if (!acao || enviando) return;
    setEnviando(true);

    try {
      const { tipo, evento } = acao;
      const resposta =
        tipo === "excluir"
          ? await fetch(`/api/eventos/${evento.id}`, { method: "DELETE" })
          : await fetch(`/api/eventos/${evento.id}/cancelar`, { method: "POST" });
      const { titulo, mensagem } = await resposta.json();
      setRetorno({ sucesso: resposta.ok, titulo, mensagem });
    } catch {
      setRetorno({
        sucesso: false,
        mensagem: "Não foi possível concluir a ação. Tente novamente.",
      });
    } finally {
      setEnviando(false);
    }
  }

  function aoFechar() {
    const atualizar = retorno?.sucesso;
    setAcao(undefined);
    setRetorno(undefined);
    if (atualizar) router.refresh();
  }

  const excluindo = acao?.tipo === "excluir";

  return (
    <>
      <ControlesFiltroEventos
        filtros={filtros}
        alterar={(nome, valor) => setFiltros((atuais) => ({ ...atuais, [nome]: valor }))}
        limpar={() => setFiltros(FILTROS_EVENTOS_VAZIOS)}
        organizadores={administrador ? opcoesDosEventos(eventos.map((evento) => evento.organizador_nome)) : undefined}
        categorias={eventos.map((evento) => evento.categoria)}
        situacoes={Object.fromEntries([...statusDisponiveis]
          .map((status) => [status, ROTULOS_STATUS_EVENTO[status as StatusEvento] ?? status]))}
        rotuloSituacao="Status"
      />

      {periodoInvalido ? (
        <p role="alert">A data final deve ser igual ou posterior à data inicial.</p>
      ) : eventosFiltrados.length === 0 ? (
        <p role="status">Nenhum evento encontrado</p>
      ) : (
        <ul className="space-y-4">
          {eventosFiltrados.map((evento) => {
            const status = evento.status as StatusEvento;
            const cancelado = evento.status === "cancelado";
            // Com inscritos não dá para excluir: só cancelar. Cancelado com inscritos não tem mais ação.
            const acaoDestrutiva: Acao["tipo"] | null =
              evento.inscritos > 0 ? (cancelado ? null : "cancelar") : "excluir";

            return (
              <li key={evento.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{evento.titulo}</h2>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${CLASSES_STATUS_EVENTO[status] ?? "bg-slate-200 text-slate-700"}`}>
                    {ROTULOS_STATUS_EVENTO[status] ?? status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  {formatarInicio(evento.inicio)} · {evento.local} · {evento.categoria}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  Inscritos: {evento.inscritos} de {evento.capacidade_maxima}
                  {administrador && ` · Organizador: ${evento.organizador_nome}`}
                </p>

                {evento.status === "rejeitado" && evento.motivo_rejeicao && (
                  <p className="mt-2 rounded-md bg-red-100 p-3 text-sm text-red-800">
                    <span className="font-medium">Motivo da rejeição:</span> {evento.motivo_rejeicao}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {!cancelado && (
                    <Link
                      href={`/organizador/eventos/${evento.id}/editar`}
                      className="rounded-md border border-[#05479A] px-4 py-2 text-sm font-semibold text-[#05479A] transition hover:bg-blue-50"
                    >
                      Editar
                    </Link>
                  )}
                  <Link
                    href={`/organizador/eventos/${evento.id}/estatisticas`}
                    className="rounded-md border border-[#05479A] px-4 py-2 text-sm font-semibold text-[#05479A] transition hover:bg-blue-50"
                  >
                    Estatísticas
                  </Link>
                  {acaoDestrutiva && (
                    <button
                      type="button"
                      onClick={() => setAcao({ tipo: acaoDestrutiva, evento })}
                      className="cursor-pointer rounded-md border border-red-700 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                    >
                      {acaoDestrutiva === "excluir" ? "Excluir" : "Cancelar evento"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <dialog
        ref={dialogo}
        aria-labelledby="titulo-acao"
        aria-describedby="mensagem-acao"
        onClose={aoFechar}
        onCancel={(e) => {
          if (enviando) e.preventDefault();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-black shadow-lg backdrop:bg-black/45"
      >
        {acao && !retorno && (
          <>
            <h2 id="titulo-acao" className="text-xl font-bold">
              {excluindo ? "Excluir evento?" : "Cancelar evento?"}
            </h2>
            <p id="mensagem-acao" className="mt-2 text-sm text-gray-700">
              {excluindo
                ? `“${acao.evento.titulo}” será excluído. Esta ação não pode ser desfeita.`
                : `“${acao.evento.titulo}” já tem ${acao.evento.inscritos} inscrito${acao.evento.inscritos === 1 ? "" : "s"}, por isso não pode ser excluído. Ele será marcado como cancelado. Esta ação não pode ser desfeita.`}
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => dialogo.current?.close()}
                disabled={enviando}
                className="w-full cursor-pointer rounded-md border border-slate-300 p-3 font-semibold hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={confirmar}
                disabled={enviando}
                className="w-full cursor-pointer rounded-md bg-red-700 p-3 font-semibold text-white hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {enviando
                  ? excluindo ? "Excluindo..." : "Cancelando..."
                  : excluindo ? "Excluir evento" : "Cancelar evento"}
              </button>
            </div>
          </>
        )}
        {acao && retorno && (
          <>
            <h2 id="titulo-acao" className="text-xl font-bold">
              {retorno.sucesso
                ? excluindo ? "Evento excluído" : "Evento cancelado"
                : (retorno.titulo ?? "Não foi possível concluir a ação")}
            </h2>
            <p id="mensagem-acao" className="mt-2 text-sm text-gray-700">{retorno.mensagem}</p>
            <button
              type="button"
              onClick={() => dialogo.current?.close()}
              className="mt-5 w-full cursor-pointer rounded-md bg-[#05479A] p-3 font-semibold text-white hover:brightness-90"
            >
              Fechar
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
