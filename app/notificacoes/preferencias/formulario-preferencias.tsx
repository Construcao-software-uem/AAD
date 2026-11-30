"use client";

import { useState, type FormEvent } from "react";
import Aviso from "@/components/ui/Aviso";
import { CATEGORIAS_NOTIFICACAO } from "@/lib/categorias-notificacao";
import type { CategoriaNotificacao, PreferenciaNotificacao } from "@/types/notificacao";

type Retorno = { sucesso: boolean; mensagem: string };

export default function FormularioPreferencias({
  preferenciasIniciais,
}: {
  preferenciasIniciais: PreferenciaNotificacao[];
}) {
  const [preferencias, setPreferencias] = useState(preferenciasIniciais);
  const [enviando, setEnviando] = useState(false);
  const [retorno, setRetorno] = useState<Retorno | null>(null);

  function alterar(categoria: CategoriaNotificacao, canal: "ativa" | "email", valor: boolean) {
    setRetorno(null);
    setPreferencias((atuais) =>
      atuais.map((preferencia) =>
        preferencia.categoria === categoria ? { ...preferencia, [canal]: valor } : preferencia
      )
    );
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setRetorno(null);

    try {
      const resposta = await fetch("/api/notificacoes/preferencias", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferencias }),
      });
      const corpo = await resposta.json().catch(() => null);
      setRetorno({
        sucesso: resposta.ok,
        mensagem: corpo?.mensagem ?? "Não foi possível salvar as preferências.",
      });
    } catch {
      setRetorno({ sucesso: false, mensagem: "Não foi possível conectar ao servidor. Tente novamente." });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={salvar} className="space-y-4">
      {retorno && (
        <Aviso
          tipo={retorno.sucesso ? "sucesso" : "erro"}
          titulo={retorno.sucesso ? "Tudo certo" : "Preferências não salvas"}
          mensagem={retorno.mensagem}
          onFechar={() => setRetorno(null)}
        />
      )}

      <ul className="space-y-3">
        {preferencias.map(({ categoria, ativa, email }) => {
          const { titulo, descricao } = CATEGORIAS_NOTIFICACAO[categoria];

          return (
            <li key={categoria} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="font-semibold text-slate-900">{titulo}</p>
              <p className="mt-1 text-sm text-gray-600">{descricao}</p>

              <div className="mt-3 flex flex-wrap gap-6 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={ativa}
                    onChange={(e) => alterar(categoria, "ativa", e.target.checked)}
                    className="h-4 w-4 accent-[#05479A]"
                  />
                  Receber na plataforma
                </label>
                <label className={`flex items-center gap-2 ${ativa ? "" : "text-gray-400"}`}>
                  <input
                    type="checkbox"
                    checked={ativa && email}
                    disabled={!ativa}
                    onChange={(e) => alterar(categoria, "email", e.target.checked)}
                    className="h-4 w-4 accent-[#05479A]"
                  />
                  Também por e-mail
                </label>
              </div>
            </li>
          );
        })}
      </ul>

      <button
        type="submit"
        disabled={enviando}
        className="cursor-pointer rounded-full bg-[#05479A] px-6 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {enviando ? "Salvando..." : "Salvar preferências"}
      </button>
    </form>
  );
}
