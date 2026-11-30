import CategoriaEventos from "@/components/eventos/CategoriaEventos";
import type { FiltrosEventos } from "@/lib/filtros-eventos";

const campo = "w-full min-w-0 rounded-lg border border-border-default bg-surface px-3 py-2 text-sm";
const rotulo = "grid min-w-0 gap-1 text-sm";

type Props = {
  filtros: FiltrosEventos;
  alterar: (nome: keyof FiltrosEventos, valor: string) => void;
  limpar: () => void;
  organizadores?: string[];
  categorias?: string[];
  situacoes: Record<string, string>;
  rotuloSituacao?: string;
};

export default function ControlesFiltroEventos({ filtros, alterar, limpar, organizadores, categorias, situacoes, rotuloSituacao = "Situação" }: Props) {
  return (
    <>
      <fieldset className="mb-6 min-w-0 rounded-xl bg-surface p-4 shadow-sm">
        <legend className="sr-only">Buscar e filtrar eventos</legend>
        <h2 className="mb-4 text-lg font-semibold" aria-hidden="true">Buscar e filtrar eventos</h2>

        <div className={`grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 ${organizadores ? "xl:grid-cols-6" : "xl:grid-cols-5"}`}>
          <label className={`${rotulo} sm:col-span-2`}>
            Palavras-chave
            <input type="search" className={campo} placeholder="Título, descrição, organizador ou local" value={filtros.busca} onChange={(e) => alterar("busca", e.target.value)} />
          </label>

          {organizadores && (
            <label className={rotulo}>
              Entidade organizadora
              <select className={campo} value={filtros.organizador} onChange={(e) => alterar("organizador", e.target.value)}>
                <option value="">Todas</option>
                {organizadores.map((nome) => <option key={nome} value={nome}>{nome}</option>)}
              </select>
            </label>
          )}

          <label className={rotulo}>
            {rotuloSituacao}
            <select className={campo} value={filtros.situacao} onChange={(e) => alterar("situacao", e.target.value)}>
              <option value="">Todas</option>
              {Object.entries(situacoes).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>{rotulo}</option>
              ))}
            </select>
          </label>

          <label className={rotulo}>
            Data inicial
            <input type="date" className={campo} value={filtros.de} onChange={(e) => alterar("de", e.target.value)} />
          </label>

          <label className={rotulo}>
            Data final
            <input type="date" className={campo} value={filtros.ate} onChange={(e) => alterar("ate", e.target.value)} />
          </label>
        </div>

        {Object.values(filtros).some(Boolean) && (
          <div className="mt-4 flex justify-end">
            <button type="button" onClick={limpar} className="text-sm font-semibold text-primary hover:underline">
              Limpar filtros
            </button>
          </div>
        )}
      </fieldset>

      <CategoriaEventos categoriasDisponiveis={categorias} selecionada={filtros.categoria} aoSelecionar={(categoria) => alterar("categoria", categoria)} />
    </>
  );
}