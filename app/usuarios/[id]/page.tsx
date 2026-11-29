import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Carregando from "@/components/Carregando";
import Footer from "@/components/Footer";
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

      <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
        <section className="mx-auto max-w-3xl space-y-6 px-6 py-10">
          <Link href="/meus-amigos" className="text-sm text-[#05479A] hover:underline">
            ← Voltar aos amigos
          </Link>
          <PerfilUsuario usuarioId={usuarioId} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
