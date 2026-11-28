"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type NotificacaoListada = {
  id: number;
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
          className={`rounded-2xl border shadow-sm ${
            notificacao.lida ? "border-slate-200 bg-white" : "border-blue-200 bg-blue-50"
          }`}
        >
          {notificacao.link ? (
            <Link href={notificacao.link} className="block rounded-2xl p-5 transition hover:bg-blue-100/60">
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
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <p className={notificacao.lida ? "font-medium text-slate-700" : "font-semibold text-slate-900"}>
          {notificacao.titulo}
        </p>
        {!notificacao.lida && (
          <span className="rounded-full bg-[#05479A] px-3 py-1 text-xs font-semibold text-white">
            Nova
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-gray-600 wrap-anywhere">{notificacao.mensagem}</p>
      <p className="mt-2 text-xs text-gray-500">{notificacao.data}</p>
    </>
  );
}
