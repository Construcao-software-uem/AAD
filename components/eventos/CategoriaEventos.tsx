"use client";

import { useState } from "react";

const categorias = [
  "Todos os eventos",
  "Saúde e medicina",
  "Literatura e artes",
  "Música e cultura",
  "Tecnologia",
];

export default function CategoriasEventos() {
  const [categoriaSelecionada, setCategoriaSelecionada] =
    useState("Todos os eventos");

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