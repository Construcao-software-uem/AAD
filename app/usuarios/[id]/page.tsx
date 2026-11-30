import LinkVoltar from "@/components/ui/LinkVoltar";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import Carregando from "@/components/Carregando";
import Header from "@/components/Header";
import { lerId } from "@/lib/rotas";
import { exigirPagina } from "@/lib/sessao";
import PerfilUsuario from "./perfil-usuario";

type PerfilUsuarioPageProps = { params: Promise<{ id: string }> };

export default function PerfilUsuarioPage({ params }: PerfilUsuarioPageProps) {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoPerfilUsuario params={params} />
    </Suspense>
  );
}

async function ConteudoPerfilUsuario({ params }: PerfilUsuarioPageProps) {
  const usuario = await exigirPagina(["comum"]);
  const usuarioId = lerId((await params).id);

  if (usuarioId === null) notFound();
  if (usuarioId === usuario.id) redirect("/perfil");

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />

      <main className="flex-1 text-foreground">
        <section className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
          <LinkVoltar href="/meus-amigos" texto="Voltar aos amigos" />
          <PerfilUsuario usuarioId={usuarioId} />
        </section>
      </main>

    </div>
  );
}
