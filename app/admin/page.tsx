import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CardIndicador from "@/components/gestao/CardIndicador";
import CardAtalho from "@/components/gestao/CardAtalho";
import AtividadeRecente from "@/components/gestao/AtividadeRecente";
import { exigirPagina } from "@/lib/sessao";
import {
    obterMetricasPlataforma,
    listarHistoricoModeracao,
} from "@/services/administracao";
import { listarSolicitacoesPendentes } from "@/services/organizadores";
import { formatarDataHora } from "@/lib/formatacao";

const ROTULOS_MODERACAO: Record<string, string> = {
    aprovado: "Aprovado",
    rejeitado: "Rejeitado",
    editado: "Editado",
    excluido: "Excluído",
};

export default function AdministradorPage() {
    return (
        <Suspense fallback={<p className="p-6">Carregando...</p>}>
            <ConteudoAdministrador />
        </Suspense>
    );
}

async function ConteudoAdministrador() {
    const usuario = await exigirPagina(["administrador"]);

    const [metricas, solicitacoesPendentes, registros] = await Promise.all([
        obterMetricasPlataforma(),
        listarSolicitacoesPendentes(),
        listarHistoricoModeracao(10),
    ]);

    const atividades = registros.map(registro => ({
        id: registro.id,
        titulo: registro.eventoTitulo,
        descricao: ROTULOS_MODERACAO[registro.acao],
        icone: "/icons/calendar.svg",
        data: formatarDataHora(registro.criadoEm),
    }));

    return (
        <div className="flex min-h-screen flex-col">
            <Header usuario={usuario} />

            <main className="flex-1 bg-linear-to-b from-blue-200 to-white text-black">
                <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">
                    <section>
                        <h1 className="text-4xl font-bold">
                            Painel do administrador
                        </h1>

                        <p className="mt-2 text-gray-700">
                            Acompanhe as solicitações pendentes e gerencie os eventos acadêmicos.
                        </p>
                    </section>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <AtividadeRecente
                            atividades={atividades}
                            titulo="Histórico de moderação"
                            rolagem
                        />

                        <div className="space-y-6">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <CardIndicador
                                    titulo="Eventos pendentes"
                                    valor={metricas.eventosPendentes}
                                    href="/admin/eventos"
                                    icone="/icons/clock.svg"
                                    variante="amarelo"
                                />

                                <CardIndicador
                                    titulo="Organizadores pendentes"
                                    valor={solicitacoesPendentes.length}
                                    href="/admin/organizadores"
                                    icone="/icons/user.svg"
                                />

                                <CardIndicador
                                    titulo="Eventos aprovados"
                                    valor={metricas.eventosAtivos}
                                    href="/admin/todos-os-eventos?status=aprovado"
                                    icone="/icons/check.svg"
                                    variante="verde"
                                />

                                <CardIndicador
                                    titulo="Organizadores aprovados"
                                    valor={metricas.organizadoresAprovados}
                                    href="/admin/contas?filtro=organizadores-aprovados"
                                    icone="/icons/user.svg"
                                    variante="verde"
                                />

                                <CardIndicador
                                    titulo="Usuários ativos"
                                    valor={metricas.totalUsuarios}
                                    href="/admin/contas?filtro=ativos"
                                    icone="/icons/user.svg"
                                />
                            </div>

                            <h2 className="text-2xl font-bold">
                                Acesso rápido
                            </h2>

                            <CardAtalho
                                titulo="Aprovar eventos"
                                descricao="Analise os eventos aguardando aprovação."
                                href="/admin/eventos"
                                icone="/icons/calendar.svg"
                            />

                            <CardAtalho
                                titulo="Aprovar organizadores"
                                descricao="Analise as solicitações de novos organizadores."
                                href="/admin/organizadores"
                                icone="/icons/user.svg"
                            />

                            <CardAtalho
                                titulo="Todos os eventos"
                                descricao="Visualize e gerencie os eventos da plataforma."
                                href="/admin/todos-os-eventos"
                                icone="/icons/calendar.svg"
                            />

                            <CardAtalho
                                titulo="Gerenciar contas"
                                descricao="Consulte os usuários cadastrados e a situação das contas."
                                href="/admin/contas"
                                icone="/icons/user.svg"
                            />

                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
