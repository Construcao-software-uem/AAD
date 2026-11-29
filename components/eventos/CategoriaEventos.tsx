"use client";

import { opcoesDosEventos } from "@/lib/filtros-eventos";


const TODAS_AS_CATEGORIAS = "Todos os eventos";

export default function CategoriaEventos({ selecionada, aoSelecionar, categoriasDisponiveis = [] }: {
  selecionada: string;
  categoriasDisponiveis?: string[];
  aoSelecionar: (categoria: string) => void;
}) {
  const categorias = [TODAS_AS_CATEGORIAS, ...opcoesDosEventos(categoriasDisponiveis)];
  const categoriaSelecionada = selecionada || TODAS_AS_CATEGORIAS;

  return (
    <div
      aria-label="Categorias de eventos"
      className="mb-6 flex flex-wrap gap-2"
    >
      {categorias.map((categoria) => (
        <button
          key={categoria}
          type="button"
          aria-pressed={categoriaSelecionada === categoria}
          onClick={() => aoSelecionar(categoria === TODAS_AS_CATEGORIAS ? "" : categoria)}
          className={`cursor-pointer rounded-full px-4 py-1 text-sm font-medium transition ${
            categoriaSelecionada === categoria
              ? "bg-[#05479A] text-white"
              : "bg-white text-gray-700 hover:bg-blue-50"
          }`}
        >
          {categoria}
        </button>
      ))}
    </div>
  );
}