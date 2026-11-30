type ChipSelecionavelProps = {
  rotulo: string;
  selecionado: boolean;
  onAlternar: () => void;
};

export default function ChipSelecionavel({
  rotulo,
  selecionado,
  onAlternar,
}: ChipSelecionavelProps) {
  return (
    <button
      type="button"
      aria-pressed={selecionado}
      onClick={onAlternar}
      className={`cursor-pointer rounded-full border px-4 py-1 text-sm transition ${
        selecionado
          ? "border-blue-200 bg-blue-200 font-medium text-primary"
          : "border-border-default bg-white text-gray-700 hover:bg-blue-50"
      }`}
    >
      {rotulo}
    </button>
  );
}