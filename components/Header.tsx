import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { rotaInicialPorPerfil } from "@/lib/navegacao";
import { contarNotificacoesNaoLidas } from "@/services/notificacoes";

import type { Usuario } from "@/types/usuario";

type HeaderProps = {
  usuario?: Pick<Usuario, "id" | "nome" | "perfil"> | null;
};

function LinkNavegacao({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className="hover:underline">
      {children}
    </Link>
  );
}

async function LinkNotificacoes({ usuarioId }: { usuarioId: number }) {
  const naoLidas = await contarNotificacoesNaoLidas(usuarioId);

  return (
    <Link href="/notificacoes" className="flex items-center gap-2 hover:underline">
      Notificações
      {naoLidas > 0 && (
        <span
          aria-label={`${naoLidas} não lidas`}
          className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#05479A]"
        >
          {naoLidas}
        </span>
      )}
    </Link>
  );
}

export default function Header({ usuario }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-linear-to-b from-[#05479A] to-[#001629] text-white">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
        <Link href={rotaInicialPorPerfil(usuario?.perfil)} className="flex items-center gap-2">
          <Image
            src="/icons/graduation-cap.svg"
            alt="Logo"
            width={24}
            height={24}
          />
          <span>AAD - Agenda Acadêmica Digital</span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-2"
        >
          {usuario ? (
            <>
              {usuario.perfil !== "comum" && (
                <>
                  <LinkNavegacao href={rotaInicialPorPerfil(usuario.perfil)}>
                    Início
                  </LinkNavegacao>
                </>
              )}

              {usuario.perfil === "administrador" ? (
                <LinkNavegacao href="/admin/todos-os-eventos">
                  Todos os eventos
                </LinkNavegacao>
              ) : (
                <LinkNavegacao href="/inicio">
                  Eventos
                </LinkNavegacao>
              )}

              <LinkNavegacao href="/calendario">
                Calendário
              </LinkNavegacao>

              {usuario.perfil === "comum" && (
                <>
                  <LinkNavegacao href="/minhas-inscricoes">
                    Minhas inscrições
                  </LinkNavegacao>

                  <LinkNavegacao href="/meus-favoritos">
                    Meus favoritos
                  </LinkNavegacao>

                  <LinkNavegacao href="/meus-amigos">
                    Meus amigos
                  </LinkNavegacao>
                </>
              )}

              {usuario.perfil === "comum" && (
                <LinkNavegacao href="/seguindo">
                  Seguindo
                </LinkNavegacao>
              )}

              {usuario.perfil === "organizador" && (
                <>
                  <LinkNavegacao href="/eventos/gerenciar">
                    Meus eventos
                  </LinkNavegacao>

                  <LinkNavegacao href="/organizador/eventos/novo">
                    Criar evento
                  </LinkNavegacao>
                </>
              )}

              {usuario.perfil === "administrador" && (
                <>
                  <LinkNavegacao href="/admin/organizadores">
                    Aprovar organizadores
                  </LinkNavegacao>

                  <LinkNavegacao href="/admin/eventos">
                    Aprovar eventos
                  </LinkNavegacao>
                </>
              )}

              <LinkNotificacoes usuarioId={usuario.id} />

              <Link
                href="/perfil"
                className="min-w-0 rounded-full border border-white/60 px-3 py-1 wrap-anywhere hover:bg-white/10"
              >
                {usuario.nome}
              </Link>
            </>
          ) : (
            <>
              <LinkNavegacao href="/login">
                Entre na sua conta
              </LinkNavegacao>

              <LinkNavegacao href="/cadastro">
                Cadastre-se
              </LinkNavegacao>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
