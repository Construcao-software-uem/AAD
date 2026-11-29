import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Carregando from "@/components/Carregando";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import AvatarPerfil from "@/components/perfil/AvatarPerfil";
import GradeEventos from "@/components/eventos/GradeEventos";
import BotaoSeguir from "@/components/seguidores/BotaoSeguir";
import { obterUsuarioLogado } from "@/lib/sessao";
import { lerId } from "@/lib/rotas";
import { rotuloTipoOrganizador } from "@/lib/rotulo-organizador";
import { listarIdsEventosInscritos } from "@/services/inscricoes";
import { listarIdsEventosFavoritos } from "@/services/favoritos";
import {
  buscarPerfilOrganizador,
  estaSeguindo,
  listarEventosPublicosDoOrganizador,
} from "@/services/seguidores";

type PerfilOrganizadorPageProps = { params: Promise<{ id: string }> };

export default function PerfilOrganizadorPage({
  params,
}: PerfilOrganizadorPageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<Carregando />}>
        <ConteudoPerfilOrganizador params={params} />
      </Suspense>
    </div>
  );
}

async function ConteudoPerfilOrganizador({
  params,
}: PerfilOrganizadorPageProps) {
  const organizadorId = lerId((await params).id);

  if (organizadorId === null) {
    notFound();
  }

  const organizador = await buscarPerfilOrganizador(organizadorId);

  if (!organizador) {
    notFound();
  }

  const usuario = await obterUsuarioLogado();
  const ehComum = usuario?.perfil === "comum";

  const [eventos, seguindo, idsEventosInscritos, idsEventosFavoritos] =
    await Promise.all([
      listarEventosPublicosDoOrganizador(organizador.id),
      ehComum ? estaSeguindo(usuario.id, organizador.id) : false,
      ehComum ? listarIdsEventosInscritos(usuario.id) : [],
      ehComum ? listarIdsEventosFavoritos(usuario.id) : [],
    ]);

  // Organizador e administrador só visualizam, como no resto do sistema.
  const somenteVisualizacao = !!usuario && !ehComum;

  return (
    <>
      <Header usuario={usuario} />

      <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
        <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
          <Link
            href="/inicio"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#05479A] hover:underline"
          >
            ← Voltar ao início
          </Link>

          <section className="rounded-xl bg-white p-8 shadow">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-6">
                <AvatarPerfil
                  nome={organizador.nome}
                  fotoPerfil={organizador.fotoPerfil}
                />

                <div>
                  <h1 className="text-2xl font-semibold">{organizador.nome}</h1>
                  <p className="text-gray-600">
                    {rotuloTipoOrganizador(organizador.tipoOrganizador)}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {organizador.totalSeguidores === 1
                      ? "1 seguidor"
                      : `${organizador.totalSeguidores} seguidores`}
                  </p>
                </div>
              </div>

              {!somenteVisualizacao && (
                <BotaoSeguir
                  organizadorId={organizador.id}
                  organizadorNome={organizador.nome}
                  seguindoInicial={seguindo}
                  autenticado={!!usuario}
                />
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-6 text-2xl font-bold">Eventos publicados</h2>

            <GradeEventos
              eventos={eventos}
              somenteVisualizacao={somenteVisualizacao}
              idsEventosInscritos={idsEventosInscritos}
              idsEventosFavoritos={idsEventosFavoritos}
              autenticado={!!usuario}
              mensagemVazia="Este perfil ainda não tem eventos publicados."
            />
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
