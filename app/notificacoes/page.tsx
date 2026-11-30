import { Suspense } from "react";
import Link from "next/link";
import Carregando from "@/components/Carregando";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { formatarDataHora } from "@/lib/formatacao";
import { linkDaNotificacao } from "@/lib/links-notificacao";
import { exigirPagina } from "@/lib/sessao";
import { listarNotificacoesDoUsuario } from "@/services/notificacoes";
import ListaNotificacoes from "./lista-notificacoes";

export default function NotificacoesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<Carregando />}>
        <ConteudoNotificacoes />
      </Suspense>
    </div>
  );
}

async function ConteudoNotificacoes() {
  const usuario = await exigirPagina();
  const notificacoes = await listarNotificacoesDoUsuario(usuario.id);

  return (
    <>
      <Header usuario={usuario} />
      <main className="flex-1 bg-linear-to-b from-blue-100 via-slate-50 to-white px-6 py-10 text-black">
        <div className="mx-auto w-full max-w-3xl space-y-8">
          <header>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Notificações</h1>
            <p className="mt-2 text-sm text-gray-600">
              Acompanhe os avisos sobre seus eventos, inscrições e sua conta.
            </p>
            {usuario.perfil === "comum" && (
              <Link
                href="/notificacoes/preferencias"
                className="mt-3 inline-flex text-sm font-medium text-[#05479A] hover:underline"
              >
                Preferências de notificação
              </Link>
            )}
          </header>

          <ListaNotificacoes
            notificacoesIniciais={notificacoes.map(({ id, tipo, titulo, mensagem, origem, lidaEm, criadoEm }) => ({
              id,
              tipo,
              titulo,
              mensagem,
              link: linkDaNotificacao({ tipo, origem }),
              lida: lidaEm !== null,
              data: formatarDataHora(criadoEm),
            }))}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
