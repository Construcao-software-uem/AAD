import { Suspense } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CardIndicador from "@/components/gestao/CardIndicador";
import CardAtalho from "@/components/gestao/CardAtalho";
import AtividadeRecente from "@/components/gestao/AtividadeRecente";
import { exigirPagina } from "@/lib/sessao";
import { listarEventosDoOrganizador } from "@/services/eventos";
import {
  CLASSES_STATUS_EVENTO,
  ROTULOS_STATUS_EVENTO,
} from "@/lib/formatacao";


export default function OrganizadorPage() {
  return (
    <Suspense fallback={<p className="p-6">Carregando...</p>}>
      <ConteudoOrganizador />
    </Suspense>
  );
}

async function ConteudoOrganizador() {
  const usuario = await exigirPagina(["organizador"]);
  const eventos = await listarEventosDoOrganizador(usuario.id);

  const aprovados = eventos.filter(e => e.status === "aprovado").length;
  const pendentes = eventos.filter(e => e.status === "pendente").length;
  const rejeitados = eventos.filter(e => e.status === "rejeitado").length;

  const atividades = eventos.slice(0, 5).map(evento => ({
  id: evento.id,
  titulo: evento.titulo,
  descricao: ROTULOS_STATUS_EVENTO[evento.status],
  classeDescricao: CLASSES_STATUS_EVENTO[evento.status],
  icone: "/icons/calendar.svg",
}));

  return (
    <div className="flex min-h-screen flex-col">
      <Header usuario={usuario} />

      <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
        <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">

          <section className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-bold">
                Painel do organizador
              </h1>

              <p className="mt-2 text-gray-700">
                Gerencie seus eventos acadêmicos, acompanhe seus status
                de avaliação e organize suas atividades.
              </p>
            </div>

            <Link
              href="/organizador/eventos/novo"
              className="rounded-lg bg-[#05479A] px-8 py-3 text-lg font-semibold text-white hover:brightness-90"
            >
              + Criar evento
            </Link>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <AtividadeRecente atividades={atividades} />

            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <CardIndicador
                  titulo="Eventos cadastrados"
                  valor={eventos.length}
                  href="/eventos/gerenciar"
                  icone="/icons/calendar.svg"
                />

                <CardIndicador
                  titulo="Aprovados"
                  valor={aprovados}
                  href="/eventos/gerenciar?status=aprovado"
                  icone="/icons/check.svg"
                  variante="verde"
                />

                <CardIndicador
                  titulo="Pendentes"
                  valor={pendentes}
                  href="/eventos/gerenciar?status=pendente"
                  icone="/icons/clock.svg"
                  variante="amarelo"
                />

                <CardIndicador
                  titulo="Rejeitados"
                  valor={rejeitados}
                  href="/eventos/gerenciar?status=rejeitado"
                  icone="/icons/x.svg"
                  variante="vermelho"
                />
              </div>

              <h2 className="text-2xl font-bold">
                Acesso rápido
              </h2>

              <CardAtalho
                titulo="Gerenciar meus eventos"
                descricao="Acompanhe a situação dos seus eventos."
                href="/eventos/gerenciar"
                icone="/icons/calendar.svg"
              />
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}