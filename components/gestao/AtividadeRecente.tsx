import Image from "next/image";

type Atividade = {
    id: number | string;
    titulo: string;
    descricao: string;
    icone: string;
    data?: string;
    classeDescricao?: string;
};

type AtividadeRecenteProps = {
    atividades: Atividade[];
    titulo?: string;
    rolagem?: boolean;
};

export default function AtividadeRecente({
    atividades, titulo = "Atividade recente", rolagem = false
}: AtividadeRecenteProps) {
    return (
        <section className="rounded-2xl bg-white p-6 shadow-md">
            <h2 className="mb-4 text-2xl font-bold">
                {titulo}
            </h2>

            {atividades.length === 0 ? (
                <p className="text-sm text-gray-500">
                    Nenhuma atividade recente.
                </p>
            ) : (
                <ul className={`divide-y divide-gray-200 ${rolagem ? "max-h-[28rem] overflow-y-auto pr-2" : ""}`}>
                    {atividades.map((atividade) => (
                        <li key={atividade.id} className="flex items-center gap-4 py-4">
                            <Image
                                src={atividade.icone}
                                alt=""
                                width={24}
                                height={24}
                                className="brightness-0"
                            />

                            <div className="min-w-0 flex-1">
                                <p className="font-semibold">{atividade.titulo}</p>

                                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${atividade.classeDescricao ?? "bg-gray-100 text-text-muted"}`}>
                                    {atividade.descricao}
                                </span>
                            </div>

                            {atividade.data && (
                                <span className="text-xs text-gray-500">
                                    {atividade.data}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}