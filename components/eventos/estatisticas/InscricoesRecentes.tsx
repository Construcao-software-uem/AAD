import type { InscricaoRecente } from "@/types/estatisticas";

type InscricoesRecentesProps = {
    inscricoes: InscricaoRecente[];
};

export default function InscricoesRecentes({
    inscricoes,
}: InscricoesRecentesProps) {
    return (
        <article className="rounded-2xl bg-white p-6 shadow-md">
            <h2 className="text-lg font-semibold">
                Inscrições recentes
            </h2>
            {inscricoes.length === 0 && (
                <p className="mt-4 text-sm text-gray-500">
                    Nenhuma inscrição registrada.
                </p>
            )}

            <ul className="mt-4 divide-y divide-gray-200">
                {inscricoes.map((inscricao) => (
                    <li key={inscricao.id} className="py-3">
                        <p className="font-semibold text-gray-900">
                            {inscricao.nome}
                        </p>

                        <p className="text-sm text-text-muted">
                            {inscricao.cursos.length > 0
                                ? inscricao.cursos.join(", ")
                                : "Curso não informado"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                            {new Date(inscricao.dataInscricao.replace(" ", "T"))
                                .toLocaleString("pt-BR", {
                                    dateStyle: "short",
                                    timeStyle: "short",
                                })}
                        </p>
                    </li>
                ))}
            </ul>
        </article>
    );
}