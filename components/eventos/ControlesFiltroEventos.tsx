import CategoriaEventos from "@/components/eventos/CategoriaEventos";
import type { FiltrosEventos } from "@/lib/filtros-eventos";

const campo = "rounded-md border border-gray-300 bg-white px-3 py-2 text-sm";
const acao = "font-semibold text-[#05479A] underline underline-offset-4";

type Props = {
  filtros: FiltrosEventos;
  alterar: (nome: keyof FiltrosEventos, valor: string) => void;
  limpar: () => void;
  organizadores?: string[];
  categorias?: string[];
  situacoes: Record<string, string>;
  rotuloSituacao?: string;
};

export default function ControlesFiltroEventos({
  filtros, alterar, limpar, organizadores, categorias, situacoes, rotuloSituacao = "Situação",
}: Props) {
  return (
    <>
      <fieldset className="mb-6 grid gap-3 rounded-xl bg-white/80 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <legend className="px-2 font-semibold">Buscar e filtrar eventos</legend>

        <label className="grid min-w-0 gap-1 text-sm sm:col-span-2">
          Palavras-chave
          <input
            type="search"
            className={campo}
            placeholder="Título, descrição, organizador ou local"
            value={filtros.busca}
            onChange={(e) => alterar("busca", e.target.value)}
          />
        </label>

        {organizadores && (
          <label className="grid min-w-0 gap-1 text-sm">
            Entidade organizadora
            <select className={campo} value={filtros.organizador} onChange={(e) => alterar("organizador", e.target.value)}>
              <option value="">Todas</option>
              {organizadores.map((nome) => <option key={nome} value={nome}>{nome}</option>)}
            </select>
          </label>
        )}

        <label className="grid gap-1 text-sm">
          {rotuloSituacao}
          <select className={campo} value={filtros.situacao} onChange={(e) => alterar("situacao", e.target.value)}>
            <option value="">Todas</option>
            {Object.entries(situacoes).map(([valor, rotulo]) => (
              <option key={valor} value={valor}>{rotulo}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-sm">
          Data inicial
          <input type="date" className={campo} value={filtros.de} onChange={(e) => alterar("de", e.target.value)} />
        </label>

        <label className="grid gap-1 text-sm">
          Data final
          <input type="date" className={campo} value={filtros.ate} onChange={(e) => alterar("ate", e.target.value)} />
        </label>

        {Object.values(filtros).some(Boolean) && (
          <button type="button" onClick={limpar} className={`${acao} self-end justify-self-start py-2 text-sm`}>
            Limpar filtros
          </button>
        )}
      </fieldset>

      <CategoriaEventos categoriasDisponiveis={categorias} selecionada={filtros.categoria} aoSelecionar={(categoria) => alterar("categoria", categoria)} />

    </>
  );
}
