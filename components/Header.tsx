import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { rotaInicialPorPerfil } from "@/lib/navegacao";

import type { Usuario } from "@/types/usuario";

type HeaderProps = {
  usuario?: Pick<Usuario, "nome" | "perfil"> | null;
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

export default function Header({ usuario }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-linear-to-b from-[#05479A] to-[#001629] text-white">
      <div className="flex items-center justify-between px-6 py-4">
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
          className="flex items-center gap-6"
        >
          {usuario ? (
            <>
              {usuario.perfil !== "comum" && (
                <LinkNavegacao href={rotaInicialPorPerfil(usuario.perfil)}>
                  Início
                </LinkNavegacao>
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
                <LinkNavegacao href="/minhas-inscricoes">
                  Minhas inscrições
                </LinkNavegacao>
              )}

              {usuario.perfil === "organizador" && (
                <>
                  <LinkNavegacao href="/organizador/eventos">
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

              <Link
                href="/perfil"
                className="rounded-full border border-white/60 px-3 py-1 hover:bg-white/10"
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