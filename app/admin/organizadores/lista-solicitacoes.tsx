"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Solicitacao {
  id: number;
  nome: string;
  email: string;
  cursos: string[];
  tipo: string | null;
  entidade: string | null;
  solicitadoEm: string;
}

const ROTULOS_TIPO: Record<string, string> = {
  extensao: "Extensão",
  pesquisa: "Pesquisa",
  professor: "Professor",
  "centro-academico": "Centro acadêmico",
  "empresa-junior": "Empresa júnior",
  "organizacao-estudantil": "Organização estudantil",
  departamento: "Departamento",
  instituicao: "Instituição",
  outro: "Outro",
};

export default function ListaSolicitacoes({
  solicitacoes,
}: {
  solicitacoes: Solicitacao[];
}) {
  const router = useRouter();
  const [processando, setProcessando] = useState<number | null>(null);
  const [erro, setErro] = useState("");

  async function decidir(solicitacao: Solicitacao, decisao: "aprovar" | "recusar") {
    if (
      decisao === "recusar" &&
      !window.confirm(`Recusar a solicitação de ${solicitacao.nome}?`)
    ) {
      return;
    }

    setErro("");
    setProcessando(solicitacao.id);

    try {
      const resposta = await fetch(`/api/admin/organizadores/${solicitacao.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decisao }),
      });

      if (!resposta.ok) {
        const corpo = await resposta.json().catch(() => null);
        setErro(
          corpo?.mensagem ?? "Não foi possível registrar a decisão. Tente novamente."
        );
      }

      router.refresh();
    } catch {
      setErro("Sem conexão com o servidor. Verifique sua conexão e tente novamente.");
    } finally {
      setProcessando(null);
    }
  }

  return (
    <div className="space-y-4">
      {erro && (
        <div role="alert" className="bg-red-200 rounded-xl p-4 text-sm">
          {erro}
        </div>
      )}

      {solicitacoes.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-6 text-center text-gray-600 shadow-sm">
          Nenhuma solicitação pendente.
        </p>
      ) : (
        <ul className="space-y-4">
          {solicitacoes.map((s) => (
            <li
              key={s.id}
              className="rounded-xl bg-slate-50 p-5 shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1 text-sm">
                <p className="text-lg font-semibold">{s.nome}</p>
                <p className="text-gray-600">{s.email}</p>
                <p>
                  <span className="font-medium">Entidade:</span> {s.entidade ?? "-"}
                </p>
                <p>
                  <span className="font-medium">Tipo:</span>{" "}
                  {(s.tipo && ROTULOS_TIPO[s.tipo]) ?? s.tipo ?? "-"}
                </p>
                <p>
                  <span className="font-medium">{s.cursos.length > 1 ? "Cursos" : "Curso"}:</span>{" "}
                  {s.cursos.length > 0 ? s.cursos.join(", ") : "-"}
                </p>
                <p className="text-gray-600">Cadastrado em {s.solicitadoEm}</p>
              </div>

              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  disabled={processando === s.id}
                  onClick={() => decidir(s, "aprovar")}
                  className="bg-[#05479A] text-white rounded-md px-4 py-2 font-semibold cursor-pointer transition hover:brightness-90 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Aprovar
                </button>
                <button
                  type="button"
                  disabled={processando === s.id}
                  onClick={() => decidir(s, "recusar")}
                  className="border border-red-600 text-red-700 rounded-md px-4 py-2 font-semibold cursor-pointer transition hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Recusar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}