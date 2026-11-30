"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import AvatarPerfil from "@/components/perfil/AvatarPerfil";
import Aviso from "@/components/ui/Aviso";
import AcoesConta from "./acoes-conta";
import { formatarDataHora } from "@/lib/formatacao";
import type { Conta } from "@/services/contas";
import type { PerfilUsuario } from "@/types/usuario";

type ContaListada = Omit<Conta, "criado_em"> & { criado_em: string };

const ROTULOS_PERFIL: Record<PerfilUsuario, string> = {
  comum: "Usuário comum",
  organizador: "Organizador",
  administrador: "Administrador",
};

export default function ListaContas({
  ordenacaoInicial,
  filtro,
  administradorId,
}: {
  ordenacaoInicial: string;
  filtro: string;
  administradorId: number;
}) {
  const [busca, setBusca] = useState("");
  const [ordenacao, setOrdenacao] = useState(ordenacaoInicial);
  const [contas, setContas] = useState<ContaListada[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [atualizacao, setAtualizacao] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setErro("");
      try {
        const parametros = new URLSearchParams({ busca: busca.trim(), ordenacao });
        if (filtro) parametros.set("filtro", filtro);
        const resposta = await fetch("/api/admin/contas?" + parametros, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!resposta.ok) throw new Error("Falha ao carregar contas.");
        const corpo = await resposta.json();
        if (!controller.signal.aborted) setContas(corpo.contas);
      } catch {
        if (!controller.signal.aborted) {
          setErro(
            "Não foi possível carregar as contas. Atualize a página para tentar novamente."
          );
        }
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [busca, ordenacao, atualizacao, filtro]);

  return (
    <section aria-label="Listagem de contas" className="space-y-6">
      {mensagem && <Aviso tipo="sucesso" titulo="Operação concluída" mensagem={mensagem} onFechar={() => setMensagem("")} />}
      <div className="grid gap-5 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:p-6">
        <div>
        <label htmlFor="busca-contas" className="mb-2 block text-sm font-medium">
          Buscar por nome ou e-mail
        </label>
        <input
          id="busca-contas"
          type="search"
          value={busca}
          onChange={(event) => {
            setBusca(event.target.value);
            setCarregando(true);
          }}
          placeholder="Digite o nome ou e-mail"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm transition focus:border-[#05479A] focus:bg-white focus:outline-2 focus:outline-blue-100"
        />
        </div>
        <div>
          <label htmlFor="ordenacao" className="mb-2 block text-sm font-medium">
            Ordenar por
          </label>
          <select
            id="ordenacao"
            name="ordenacao"
            value={ordenacao}
            onChange={(event) => {
              setOrdenacao(event.target.value);
              setCarregando(true);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-[#05479A] focus:outline-2 focus:outline-blue-100 sm:min-w-56"
          >
            <option value="recentes">Mais recentes primeiro</option>
            <option value="antigas">Mais antigas primeiro</option>
            <option value="nome-az">A - Z</option>
            <option value="nome-za">Z - A</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold text-slate-800">Contas encontradas</h2>
        <span className="rounded-lg bg-blue-100 px-3 py-1 text-sm font-semibold text-[#05479A]" aria-live="polite">
          {carregando ? "…" : contas.length}
        </span>
      </div>

      {carregando ? (
        <p role="status" className="py-8 text-center text-gray-600">Buscando contas...</p>
      ) : erro ? (
        <p role="alert" className="rounded-xl bg-red-100 p-4 text-red-800">{erro}</p>
      ) : contas.length === 0 ? (
        <p className="rounded-2xl border border-blue-100 bg-white p-10 text-center text-gray-600 shadow-sm">
          Nenhuma conta encontrada.
        </p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {contas.map((conta) => (
            <li key={conta.id} className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-start gap-3 p-5 sm:p-6">
                <AvatarPerfil
                  nome={conta.nome}
                  fotoPerfil={conta.foto_perfil}
                  tamanho="pequeno"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold break-words text-slate-900">{conta.nome}</h3>
                  <p className="mt-1 text-sm text-slate-500">{ROTULOS_PERFIL[conta.perfil]}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${
                    conta.status === "ativo"
                      ? "border-green-200 bg-green-50 text-green-800"
                      : "border-slate-200 bg-slate-100 text-slate-600"
                  }`}
                >
                  {conta.status === "ativo" ? "Ativa" : "Desativada"}
                </span>
              </div>
              <dl className="text-sm">
                <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                  <dt className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Image src="/icons/mail.svg" alt="" width={16} height={16} />
                    E-mail
                  </dt>
                  <dd className="break-all text-slate-700">{conta.email}</dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 sm:px-6">
                  <dt className="flex items-center gap-2 text-xs text-slate-500">
                    <Image src="/icons/calendar.svg" alt="" width={16} height={16} />
                    Data de cadastro
                  </dt>
                  <dd className="text-xs font-medium text-slate-600">{formatarDataHora(new Date(conta.criado_em))}</dd>
                </div>
              </dl>
              {conta.id === administradorId ? (
                <p className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">Sua conta</p>
              ) : (
                <AcoesConta conta={conta} onConcluido={(texto) => {
                  setMensagem(texto);
                  setCarregando(true);
                  setAtualizacao((valor) => valor + 1);
                }} />
              )}
            </li>
          ))}
        </ul>
      )}

    </section>
  );
}
