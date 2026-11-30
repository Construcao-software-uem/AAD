import LinkVoltar from "@/components/ui/LinkVoltar";
import { Suspense } from "react";
import Link from "next/link";
import Carregando from "@/components/Carregando";
import Header from "@/components/Header";
import GradeEventos from "@/components/eventos/GradeEventos";
import BotaoSeguir from "@/components/seguidores/BotaoSeguir";
import { exigirPagina } from "@/lib/sessao";
import { rotuloTipoOrganizador } from "@/lib/rotulo-organizador";
import { listarIdsEventosInscritos } from "@/services/inscricoes";
import { listarIdsEventosFavoritos } from "@/services/favoritos";
import {
  listarEventosDosSeguidos,
  listarOrganizadoresSeguidos,
} from "@/services/seguidores";

export default function SeguindoPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<Carregando />}>
        <ConteudoSeguindo />
      </Suspense>
    </div>
  );
}

async function ConteudoSeguindo() {
  // Só usuário comum segue perfis; os demais voltam para /inicio.
  const usuario = await exigirPagina(["comum"]);

  const [organizadores, eventos, idsEventosInscritos, idsEventosFavoritos] =
    await Promise.all([
      listarOrganizadoresSeguidos(usuario.id),
      listarEventosDosSeguidos(usuario.id),
      listarIdsEventosInscritos(usuario.id),
      listarIdsEventosFavoritos(usuario.id),
    ]);

  return (
    <>
      <Header usuario={usuario} />

      <main className="flex-1 text-foreground">
        <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
          <section>
            <LinkVoltar href="/inicio" texto="Voltar ao início" />
            <h1 className="mb-6 mt-2 text-3xl font-bold">Seguindo</h1>

            {organizadores.length === 0 ? (
              <p className="text-sm text-text-muted">
                Você ainda não segue nenhum organizador ou professor. Abra um
                evento em{" "}
                <Link href="/inicio" className="font-semibold text-primary hover:underline">
                  Eventos
                </Link>{" "}
                e clique em &quot;Seguir&quot; para acompanhar quem publica.
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {organizadores.map((organizador) => (
                  <li
                    key={organizador.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white p-4 shadow"
                  >
                    <Link
                      href={`/organizadores/${organizador.id}`}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-lg font-semibold text-primary"
                      >
                        {organizador.nome.charAt(0).toUpperCase()}
                      </span>

                      <span className="min-w-0">
                        <span className="block break-words font-semibold hover:underline">
                          {organizador.nome}
                        </span>
                        <span className="block text-xs text-gray-500">
                          {rotuloTipoOrganizador(organizador.tipoOrganizador)}
                        </span>
                      </span>
                    </Link>

                    <BotaoSeguir
                      organizadorId={organizador.id}
                      organizadorNome={organizador.nome}
                      seguindoInicial
                      autenticado
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="mb-6 text-2xl font-bold">
              Eventos de quem você segue
            </h2>

            <GradeEventos
              eventos={eventos}
              somenteVisualizacao={false}
              idsEventosInscritos={idsEventosInscritos}
              idsEventosFavoritos={idsEventosFavoritos}
              autenticado
              mensagemVazia={
                organizadores.length === 0
                  ? "Siga organizadores para ver os eventos deles aqui."
                  : "Os perfis que você segue ainda não têm eventos publicados."
              }
            />
          </section>
        </div>
      </main>

    </>
  );
}
