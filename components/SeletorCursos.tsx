"use client";

import { useState, type KeyboardEvent } from "react";
import ChipSelecionavel from "@/components/ChipSelecionavel";
import { CURSOS, LIMITE_NOME_CURSO } from "@/lib/cursos";

type SeletorCursosProps = {
  cursos: string[];
  multiplo: boolean;
  invalido?: boolean;
  onChange: (cursos: string[]) => void;
};

export default function SeletorCursos({
  cursos,
  multiplo,
  invalido = false,
  onChange,
}: SeletorCursosProps) {
  const [extras, setExtras] = useState(() =>
    cursos.filter((curso) => !CURSOS.includes(curso))
  );
  const [novoCurso, setNovoCurso] = useState("");
  const opcoes = [...CURSOS, ...extras];

  const selecionar = (curso: string) =>
    onChange(multiplo ? [...cursos, curso] : [curso]);

  function alternar(curso: string) {
    if (cursos.includes(curso)) {
      onChange(cursos.filter((atual) => atual !== curso));
    } else {
      selecionar(curso);
    }
  }

  function adicionarOutro() {
    const curso = novoCurso.trim();
    if (!curso) return;

    if (!opcoes.includes(curso)) setExtras([...extras, curso]);
    if (!cursos.includes(curso)) selecionar(curso);
    setNovoCurso("");
  }

  function aoPressionarTecla(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key !== "Enter") return;
    evento.preventDefault();
    adicionarOutro();
  }

  return (
    <div
      id="cursos"
      tabIndex={-1}
      role="group"
      aria-label="Cursos"
      className={`rounded-md border bg-white p-3 shadow-sm outline-none ${
        invalido ? "border-error" : "border-border-default"
      }`}
    >
      <div className="flex flex-wrap gap-2">
        {opcoes.map((curso) => (
          <ChipSelecionavel
            key={curso}
            rotulo={curso}
            selecionado={cursos.includes(curso)}
            onAlternar={() => alternar(curso)}
          />
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={novoCurso}
          maxLength={LIMITE_NOME_CURSO}
          placeholder="Outro curso: digite e clique em Adicionar"
          aria-label="Adicionar outro curso"
          onChange={(evento) => setNovoCurso(evento.target.value)}
          onKeyDown={aoPressionarTecla}
          className="flex-1 rounded-lg border border-border-default bg-surface p-2 text-sm placeholder:text-gray-400"
        />
        <button
          type="button"
          onClick={adicionarOutro}
          className="cursor-pointer rounded-md bg-primary px-4 text-sm text-white hover:brightness-90"
        >
          Adicionar
        </button>
      </div>
    </div>
  );
}