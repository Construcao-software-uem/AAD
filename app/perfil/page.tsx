import { classesBotao } from "@/lib/estilos-ui";
import { rotaInicialPorPerfil } from "@/lib/navegacao";
import LinkVoltar from "@/components/ui/LinkVoltar";
import Link from "next/link";
import { Suspense } from "react";
import Carregando from "@/components/Carregando";
import Header from "@/components/Header";
import AvatarPerfil from "@/components/perfil/AvatarPerfil";
import CampoPerfil from "@/components/perfil/CampoPerfil";
import { temCursos, temInteresses } from "@/lib/campos-perfil";
import { exigirPagina } from "@/lib/sessao";
import { buscarPerfil } from "@/services/perfil";
import BotaoSair from "@/components/perfil/BotaoSair";

const TEXTO_NAO_INFORMADO = "Não informado";
const TEXTO_SEM_INTERESSES = "Nenhum interesse selecionado.";

export default function PerfilPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<Carregando />}>
        <ConteudoPerfil />
      </Suspense>
    </div>
  );
}

async function ConteudoPerfil() {
  const usuario = await exigirPagina();
  const perfil = await buscarPerfil(usuario.id);

  return (
    <>
      <Header usuario={usuario} />
      <main className="flex-1 text-foreground">
        <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <LinkVoltar href={rotaInicialPorPerfil(usuario.perfil)} texto="Voltar ao início" />
          <h1 className="mb-6 mt-2 text-3xl font-bold">Meu perfil</h1>

          <div className="rounded-xl bg-white p-8 shadow">
            <div className="flex flex-wrap items-center gap-6">
              <AvatarPerfil nome={perfil.nome} fotoPerfil={perfil.fotoPerfil} />
              <div>
                <p className="text-2xl font-semibold">{perfil.nome}</p>
                <p className="text-text-muted">{perfil.email}</p>
              </div>
            </div>

            <dl className="mt-8 space-y-6">
              {temCursos(perfil.perfil) && (
              <CampoPerfil rotulo={perfil.cursos.length > 1 ? "Cursos" : "Curso"}>
                {perfil.cursos.length === 0
                  ? TEXTO_NAO_INFORMADO
                  : perfil.cursos.join(", ")}
              </CampoPerfil>
              )}
              {temInteresses(perfil.perfil) && (
              <CampoPerfil rotulo="Interesses">
                {perfil.interesses.length === 0 ? (
                  <span className="text-text-muted">{TEXTO_SEM_INTERESSES}</span>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {perfil.interesses.map((interesse) => (
                      <li
                        key={interesse.id}
                        className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-primary"
                      >
                        {interesse.nome}
                      </li>
                    ))}
                  </ul>
                )}
              </CampoPerfil>
              )}
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/perfil/editar"
                className={classesBotao("primario")}
              >
                Editar perfil
              </Link>

              <BotaoSair />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}