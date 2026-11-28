import Link from "next/link";
import { Suspense } from "react";
import Carregando from "@/components/Carregando";
import Footer from "@/components/Footer";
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
      <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
        <section className="mx-auto max-w-3xl px-6 py-10">
          <h1 className="mb-6 text-3xl font-bold">Meu perfil</h1>

          <div className="rounded-xl bg-white p-8 shadow">
            <div className="flex flex-wrap items-center gap-6">
              <AvatarPerfil nome={perfil.nome} fotoPerfil={perfil.fotoPerfil} />
              <div>
                <p className="text-2xl font-semibold">{perfil.nome}</p>
                <p className="text-gray-600">{perfil.email}</p>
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
                  <span className="text-gray-600">{TEXTO_SEM_INTERESSES}</span>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {perfil.interesses.map((interesse) => (
                      <li
                        key={interesse.id}
                        className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-[#05479A]"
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
                className="rounded-full bg-[#05479A] px-5 py-2 text-sm font-medium text-white hover:opacity-90"
              >
                Editar perfil
              </Link>

              <BotaoSair />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}