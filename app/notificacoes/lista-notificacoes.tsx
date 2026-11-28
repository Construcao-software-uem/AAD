"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type NotificacaoListada = {
  id: number;
  titulo: string;
  mensagem: string;
  link: string;
  lida: boolean;
  data: string;
};

function LinkCondicional({ href, children }: { href: string, children: ReactNode }) {
  return href.length !== 0
    ? <Link href={href}>
        { children }
      </Link>
    : <>
        {children}
      </>
}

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
        <LinkCondicional
          key={notificacao.id}
          href={notificacao.link}
        >
          <li
            key={notificacao.id}
            className={`rounded-2xl border p-5 shadow-sm ${
              notificacao.lida ? "border-slate-200 bg-white" : "border-blue-200 bg-blue-50"
              }`}
          >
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
          </li>
        </LinkCondicional>
      ))}
    </ul>
  );
}
