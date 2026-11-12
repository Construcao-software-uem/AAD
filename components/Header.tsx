import Image from "next/image";
import Link from "next/link";
import type { Usuario } from "@/types/usuario";

type HeaderProps = {
  usuario?: Pick<Usuario, "nome" | "perfil"> | null;
};

export default function Header({ usuario }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-linear-to-b from-[#05479A] to-[#001629] text-white">
      <div className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/icons/graduation-cap.svg" alt="Logo" width={24} height={24} />
          <span>AAD - Agenda Acadêmica Digital</span>
        </Link>
        <nav aria-label="Navegação principal" className="flex items-center gap-6">
          {usuario ? (
             <>
              <Link href="/eventos" className="hover:underline">
                Eventos
              </Link>

              <Link href="/calendario" className="hover:underline">
                Calendário
              </Link>

              {usuario.perfil === "comum" && (
                <Link href="/minhas-inscricoes" className="hover:underline">
                  Minhas inscrições
                </Link>
              )}

              {usuario.perfil === "organizador" && (
                <>
                  <Link
                    href="/organizador/eventos"
                    className="hover:underline"
                  >
                    Meus eventos
                  </Link>

                  <Link
                    href="/organizador/eventos/novo"
                    className="hover:underline"
                  >
                    Criar evento
                  </Link>
                </>
              )}

              {usuario.perfil === "administrador" && (
                <Link
                  href="/admin/organizadores"
                  className="hover:underline"
                >
                  Aprovar organizadores
                </Link>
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
              <Link href="/login" className="hover:underline">
                Entre na sua conta
              </Link>

              <Link href="/cadastro" className="hover:underline">
                Cadastre-se
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}