import Link from "next/link";
import type { ReactNode } from "react";
import AvatarPerfil from "@/components/perfil/AvatarPerfil";
import type { UsuarioResumo } from "@/types/amizade";

type LinhaUsuarioProps = {
  usuario: UsuarioResumo;
  detalhe?: string;
  children?: ReactNode;
};

export default function LinhaUsuario({ usuario, detalhe, children }: LinhaUsuarioProps) {
  return (
    <li className="flex flex-wrap items-center gap-4 py-4">
      <Link href={`/usuarios/${usuario.id}`} className="flex min-w-0 flex-1 items-center gap-4">
        <AvatarPerfil nome={usuario.nome} fotoPerfil={usuario.fotoPerfil} tamanho="pequeno" />
        <span className="min-w-0">
          <span className="block font-semibold wrap-anywhere hover:underline">{usuario.nome}</span>
          <span className="block text-sm text-text-muted">
            {detalhe ?? (usuario.cursos.join(", ") || "Curso não informado")}
          </span>
        </span>
      </Link>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </li>
  );
}
