import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { exigirPagina } from "@/lib/sessao";
import { buscarEventoParaEdicao } from "@/services/eventos";
import CardIndicador from "@/components/gestao/CardIndicador";
import { obterEstatisticasEvento, listarInscricoesRecentes, obterDistribuicaoCursos } from "@/services/estatisticas";
import OcupacaoEvento from "@/components/eventos/estatisticas/OcupacaoEvento";
import InscricoesRecentes from "@/components/eventos/estatisticas/InscricoesRecentes";
import DistribuicaoCursos from "@/components/eventos/estatisticas/DistribuicaoCursos";
import Header from "@/components/Header";

type Props = { params: Promise<{ id: string }> };

export default function EditarEventoPage({ params }: Props) {
  return (
    <Suspense fallback={<p role="status" className="p-6">Carregando evento...</p>}>
      <EditarEventoAutenticado params={params} />
    </Suspense>
  );
}

async function EditarEventoAutenticado({ params }: Props) {
  const usuario = await exigirPagina(["organizador", "administrador"]);

  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) notFound();

  const busca = await buscarEventoParaEdicao(id, usuario);

  if (busca.tipo === "nao-encontrado") notFound();
  if (busca.tipo === "acesso-negado") redirect("/inicio");

  const estatisticas = await obterEstatisticasEvento(id);

  if (!estatisticas) notFound();
  const inscricoesRecentes = await listarInscricoesRecentes(id);
  const distribuicaoCursos = await obterDistribuicaoCursos(id);

  const taxaConversao = estatisticas.totalVisualizacoes > 0
    ? Number((estatisticas.inscricoesConfirmadas /
      estatisticas.totalVisualizacoes * 100).toFixed(2))
    : 0;

  return (
    <div className="flex min-h-screen flex-col">
    <Header usuario={usuario} />
    <main className="min-h-screen bg-linear-to-b from-blue-200 to-white px-4 py-8 text-black sm:py-12">
      <section className="mx-auto max-w-7xl rounded-2xl bg-slate-50 p-4 shadow-md sm:p-6">
        <Link href="/eventos/gerenciar" className="text-sm font-semibold text-[#05479A] hover:underline">
          Voltar aos eventos
        </Link>
        <h1 className="mt-4 text-2xl font-bold">Estatísticas do evento &quot;{busca.evento.titulo}&quot;</h1> 
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <CardIndicador
            titulo="Visualizações"
            valor={estatisticas.totalVisualizacoes}
            icone="/icons/eye.svg"
          />

          <CardIndicador
            titulo="Total de inscrições"
            valor={estatisticas.totalInscricoes}
            icone="/icons/calendar.svg"
          />

          <CardIndicador
            titulo="Taxa de conversão"
            valor={taxaConversao}
            icone="/icons/lock.svg"
            porcentagem
          />

          <CardIndicador
            titulo="Confirmados"
            valor={estatisticas.inscricoesConfirmadas}
            icone="/icons/check.svg"
            variante="verde"
          />

          <CardIndicador
            titulo="Pendentes"
            valor={estatisticas.listaEspera}
            icone="/icons/clock.svg"
            variante="amarelo"
          />

          <CardIndicador
            titulo="Inscrições canceladas"
            valor={estatisticas.inscricoesCanceladas}
            icone="/icons/x.svg"
            variante="vermelho"
          />

          
        </div>
        <div className="mt-6">
          <OcupacaoEvento
            inscritos={estatisticas.inscricoesConfirmadas}
            capacidade={estatisticas.capacidadeMaxima}
          />
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <InscricoesRecentes inscricoes={inscricoesRecentes} />

          <DistribuicaoCursos
            cursos={distribuicaoCursos}
            totalInscritos={estatisticas.inscricoesConfirmadas}
          />
        </div>
      </section>
    </main>
    </div>
  );
}
