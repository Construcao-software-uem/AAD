type OcupacaoEventoProps = {
  inscritos: number;
  capacidade: number;
};

export default function OcupacaoEvento({
  inscritos,
  capacidade,
}: OcupacaoEventoProps) {
  const vagasDisponiveis = Math.max(0, capacidade - inscritos);

  const porcentagem = capacidade > 0
    ? (inscritos / capacidade) * 100
    : 0;

return (
  <article className="rounded-2xl bg-white p-6 shadow-md">
    <h2 className="text-lg font-semibold">
      Ocupação do evento
    </h2>

    <div className="mt-4 flex items-center justify-between">
      <p className="text-xl font-bold">
        {inscritos}/{capacidade} vagas
      </p>

      <span className="text-sm text-text-muted">
        {porcentagem.toFixed(1)}%
      </span>
    </div>

    <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-200">
      <div
        className="h-full rounded-full bg-blue-600"
        style={{ width: `${Math.min(porcentagem, 100)}%` }}
      />
    </div>

    <p className="mt-3 text-sm text-text-muted">
      {vagasDisponiveis} vagas disponíveis
    </p>
  </article>
);}