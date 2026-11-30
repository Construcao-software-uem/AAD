import type { DistribuicaoCurso } from "@/types/estatisticas";

type DistribuicaoCursosProps = {
    cursos: DistribuicaoCurso[];
    totalInscritos: number;
};

export default function DistribuicaoCursos({
    cursos,
    totalInscritos,
}: DistribuicaoCursosProps) {
    return (
        <article className="rounded-2xl bg-white p-6 shadow-md">
            <h2 className="text-lg font-semibold">
                Distribuição por curso
            </h2>

            {cursos.length === 0 && (
                <p className="mt-4 text-sm text-gray-500">
                    Nenhuma inscrição registrada.
                </p>
            )}

            <div className="mt-4 space-y-5">
                {cursos.map((curso) => {
                    const porcentagem = totalInscritos > 0
                        ? curso.quantidade / totalInscritos * 100
                        : 0;

                    return (
                        <div key={curso.curso}>
                            <div className="flex justify-between gap-2">
                                <p className="text-sm font-medium">
                                    {curso.curso}
                                </p>

                                <span className="text-sm text-text-muted">
                                    {porcentagem.toFixed(1)}%
                                </span>
                            </div>

                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200">
                                <div
                                    className="h-full rounded-full bg-blue-600"
                                    style={{ width: `${porcentagem}%` }}
                                />
                            </div>

                            <p className="mt-1 text-xs text-gray-500">
                                {curso.quantidade} inscrito(s)
                            </p>
                        </div>
                    );
                })}
            </div>
            {cursos.length > 0 && (
                <p className="mt-4 text-xs text-gray-500">
                    Um inscrito pode estar associado a mais de um curso.
                </p>
            )}
        </article>
    );
}