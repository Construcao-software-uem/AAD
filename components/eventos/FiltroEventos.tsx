export default function FiltrosEventos() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-1 rounded-full font-medium bg-white px-4 py-2 text-sm">
        Ordenar por:

        <select
          defaultValue="recentes"
          className="bg-transparent font-medium text-[#05479A]"
        >
          <option value="recentes">Mais recentes</option>
        </select>
      </label>

      <button
        type="button"
        className="rounded-full bg-white px-4 py-2 text-sm font-medium hover:bg-blue-50"
      >
        Filtros
      </button>
    </div>
  );
}