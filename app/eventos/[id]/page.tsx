import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  buscarEventoPublicoPorId,
  listarEventosRelacionados,
  buscarEventoCanceladoDoUsuarioPorId,
} from "@/services/eventos";
import { obterUsuarioLogado } from "@/lib/sessao";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EventoBanner from "@/components/eventos/EventoBanner";
import EventoInformacoes from "@/components/eventos/EventoInformacoes";
import EventosRelacionados from "@/components/eventos/EventosRelacionados";
import AmigosNoEvento from "@/components/amigos/AmigosNoEvento";
import Link from "next/link";
import {
  obterDisponibilidadeInscricao,
  listarIdsEventosInscritos,
} from "@/services/inscricoes";
import { listarIdsEventosFavoritos } from "@/services/favoritos";
import { estaSeguindo } from "@/services/seguidores";
import RegistroVisualizacao from "@/components/eventos/RegistroVisualizacao";

type DetalhesEventoPageProps = {
  params: Promise<{ id: string }>;
};

export default function DetalhesEventoPage({
  params,
}: DetalhesEventoPageProps) {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoDetalhesEvento params={params} />
    </Suspense>
  );
}

function Carregando() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-b from-blue-200 to-white">
      <p className="text-gray-600">Carregando...</p>
    </main>
  );
}

async function ConteudoDetalhesEvento({
  params,
}: DetalhesEventoPageProps) {
  const { id } = await params;
  const eventoId = Number(id);

  if (!Number.isSafeInteger(eventoId) || eventoId <= 0) {
    notFound();
  }

  const usuario = await obterUsuarioLogado();

  const evento =
    (await buscarEventoPublicoPorId(eventoId)) ??
    (usuario?.perfil === "comum"
      ? await buscarEventoCanceladoDoUsuarioPorId(eventoId, usuario.id)
      : null);

  if (!evento) {
    notFound();
  }

  const idsEventosFavoritos =
    usuario?.perfil === "comum"
      ? await listarIdsEventosFavoritos(usuario.id)
      : [];

  const idsEventosInscritos =
    usuario?.perfil === "comum"
      ? await listarIdsEventosInscritos(usuario.id)
      : [];

  const disponibilidade = await obterDisponibilidadeInscricao(
    evento.id,
    usuario?.id ?? null
  );

  if (!disponibilidade) {
    notFound();
  }

  const seguindoOrganizador =
    usuario?.perfil === "comum"
      ? await estaSeguindo(usuario.id, evento.organizadorId)
      : false;

  const somenteVisualizacao =
    usuario?.perfil === "organizador" ||
    usuario?.perfil === "administrador";

  const eventosRelacionados = await listarEventosRelacionados(
    evento.id,
    evento.categoria
  );

  return (
    <div className="flex min-h-screen flex-col">
      <RegistroVisualizacao eventoId={evento.id} />
      <Header usuario={usuario} />

      <main className="flex-1 bg-linear-to-b from-blue-200 to-white">
        <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
          <Link
            href="/inicio"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#05479A] hover:underline"
          >
            ← Voltar ao início
          </Link>

          <EventoBanner
            evento={evento}
            somenteVisualizacao={somenteVisualizacao}
            disponibilidade={disponibilidade}
            autenticado={!!usuario}
            seguindoOrganizador={seguindoOrganizador}
            favoritado={idsEventosFavoritos.includes(evento.id)}
          />

          {usuario?.perfil === "comum" && <AmigosNoEvento eventoId={evento.id} />}

          <EventoInformacoes evento={evento} />

          <EventosRelacionados
            eventos={eventosRelacionados}
            somenteVisualizacao={somenteVisualizacao}
            idsEventosInscritos={idsEventosInscritos}
            idsEventosFavoritos={idsEventosFavoritos}
            autenticado={!!usuario}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}