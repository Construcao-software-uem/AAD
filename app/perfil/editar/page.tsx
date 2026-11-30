import LinkVoltar from "@/components/ui/LinkVoltar";
import { Suspense } from "react";
import Carregando from "@/components/Carregando";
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
      <main className="flex-1 text-foreground">
        <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <LinkVoltar href="/perfil" texto="Voltar ao perfil" />
          <h1 className="mb-6 mt-2 text-3xl font-bold">Editar perfil</h1>
          <FormularioEdicaoPerfil
            perfil={perfil}
            interessesDisponiveis={interessesDisponiveis}
            multiplosCursos={podeTerVariosCursos(perfil)}
          />
          {usuario.perfil === "comum" && <PrivacidadeAmigos />}
        </section>
      </main>
    </>
  );
}