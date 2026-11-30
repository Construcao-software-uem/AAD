"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { TipoNotificacao } from "@/types/notificacao";

const ICONES: Record<TipoNotificacao, string> = {
  evento_aprovado: "check",
  evento_rejeitado: "circle-alert",
  evento_excluido: "circle-alert",
  evento_cancelado: "circle-alert",
  evento_alterado: "pen",
  inscricao_efetivada: "book-open-check",
  conta_aprovada: "id-card",
  conta_recusada: "id-card",
  conta_desativada: "lock",
  conta_reativada: "user",
  evento_relevante: "star",
  evento_perfil_seguido: "user",
  lembrete_evento: "clock",
  amigo_pendente: "user",
  amigo_aceito: "check",
  convite_evento: "mail",
};

type NotificacaoListada = {
  id: number;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string;
  link: string | null;
  lida: boolean;
  data: string;
};

export default function ListaNotificacoes({
  notificacoesIniciais,
}: {
  notificacoesIniciais: NotificacaoListada[];
}) {
  const router = useRouter();
  const [notificacoes] = useState(notificacoesIniciais);
  const marcacaoEnviada = useRef(false);

  useEffect(() => {
    if (marcacaoEnviada.current || notificacoes.every(({ lida }) => lida)) return;
    marcacaoEnviada.current = true;

    fetch("/api/notificacoes", { method: "PATCH" })
      .then((resposta) => {
        if (resposta.ok) router.refresh();
      })
      .catch(() => {});
  }, [notificacoes, router]);

  if (notificacoes.length === 0) {
    return (
      <section className="rounded-2xl bg-white p-6 shadow-md">
        <p className="text-sm text-gray-500">Você ainda não recebeu notificações.</p>
      </section>
    );
  }

  return (
    <ul className="space-y-3">
      {notificacoes.map((notificacao) => (
        <li
          key={notificacao.id}
          className={`overflow-hidden rounded-2xl border transition ${
            notificacao.lida
              ? "border-slate-200 bg-slate-50"
              : "border-blue-200 border-l-4 border-l-[#05479A] bg-white shadow-md"
          }`}
        >
          {notificacao.link ? (
            <Link href={notificacao.link} className="block p-5 hover:bg-blue-50">
              <ConteudoNotificacao notificacao={notificacao} />
            </Link>
          ) : (
            <div className="p-5">
              <ConteudoNotificacao notificacao={notificacao} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function ConteudoNotificacao({ notificacao }: { notificacao: NotificacaoListada }) {
  const { lida } = notificacao;

  return (
    <div className="flex items-start gap-4">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
          lida ? "bg-slate-200" : "bg-[#05479A]"
        }`}
      >
        <Image
          src={`/icons/${ICONES[notificacao.tipo]}.svg`}
          alt=""
          width={20}
          height={20}
          className={lida ? "opacity-60" : "brightness-0 invert"}
        />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className={lida ? "font-semibold text-slate-700" : "text-lg font-bold text-[#05479A]"}>
            {notificacao.titulo}
          </p>
          {!lida && (
            <span className="rounded-full bg-[#05479A] px-3 py-1 text-xs font-semibold text-white">
              Nova
            </span>
          )}
        </div>
        <p className={`mt-1 wrap-anywhere ${lida ? "text-sm text-gray-600" : "text-base text-gray-900"}`}>
          {notificacao.mensagem}
        </p>
        <p className="mt-2 text-xs text-gray-500">{notificacao.data}</p>
      </div>
    </div>
  );
}
