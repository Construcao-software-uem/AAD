import { Suspense } from "react";
import Carregando from "@/components/Carregando";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import FormularioEdicaoPerfil from "@/components/perfil/FormularioEdicaoPerfil";
import PrivacidadeAmigos from "@/components/perfil/PrivacidadeAmigos";
import { exigirPagina } from "@/lib/sessao";
import { listarInteresses } from "@/services/interesses";
import { buscarPerfil, podeTerVariosCursos } from "@/services/perfil";

export default function EditarPerfilPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<Carregando />}>
        <ConteudoEdicao />
      </Suspense>
    </div>
  );
}

async function ConteudoEdicao() {
  const usuario = await exigirPagina();
  const [perfil, interessesDisponiveis] = await Promise.all([
    buscarPerfil(usuario.id),
    listarInteresses(),
  ]);

  return (
    <>
      <Header usuario={usuario} />
      <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
        <section className="mx-auto max-w-3xl px-6 py-10">
          <h1 className="mb-6 text-3xl font-bold">Editar perfil</h1>
          <FormularioEdicaoPerfil
            perfil={perfil}
            interessesDisponiveis={interessesDisponiveis}
            multiplosCursos={podeTerVariosCursos(perfil)}
          />
          {usuario.perfil === "comum" && <PrivacidadeAmigos />}
        </section>
      </main>
      <Footer />
    </>
  );
}