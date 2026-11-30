import { rotaInicialPorPerfil } from "@/lib/navegacao";
import LinkVoltar from "@/components/ui/LinkVoltar";
import { Suspense } from "react";
import Link from "next/link";
import Carregando from "@/components/Carregando";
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
      <main className="flex-1 px-4 py-8 sm:px-6 text-black">
        <div className="mx-auto w-full max-w-4xl space-y-8">
          <header>
            <LinkVoltar href={rotaInicialPorPerfil(usuario.perfil)} texto="Voltar ao início" />
            <h1 className="mt-2 text-3xl font-bold">Notificações</h1>
            <p className="mt-2 text-sm text-text-muted">
              Acompanhe os avisos sobre seus eventos, inscrições e sua conta.
            </p>
            {usuario.perfil === "comum" && (
              <Link
                href="/notificacoes/preferencias"
                className="mt-3 inline-flex text-sm font-medium text-primary hover:underline"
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
    </>
  );
}
