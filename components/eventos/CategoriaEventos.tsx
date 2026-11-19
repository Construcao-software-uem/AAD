"use client";

import { useState } from "react";
import { CATEGORIAS_EVENTO } from "@/lib/categorias-evento";

const TODAS_AS_CATEGORIAS = "Todos os eventos";
const categorias = [TODAS_AS_CATEGORIAS, ...CATEGORIAS_EVENTO];

export default function CategoriaEventos() {
  const [categoriaSelecionada, setCategoriaSelecionada] =
    useState(TODAS_AS_CATEGORIAS);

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
          onClick={() => setCategoriaSelecionada(categoria)}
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