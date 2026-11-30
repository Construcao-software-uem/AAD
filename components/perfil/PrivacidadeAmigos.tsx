"use client";

import { useState } from "react";
import EstadoLista from "@/components/amigos/EstadoLista";
import { BOTAO_PRIMARIO } from "@/components/amigos/estilos";
import { useRequisicao } from "@/components/amigos/useRequisicao";
import Aviso from "@/components/ui/Aviso";
import { buscarPrivacidade, salvarPrivacidade } from "@/lib/api-amigos";
import type { PrivacidadeAmizades } from "@/types/amizade";

const OPCOES: { campo: keyof PrivacidadeAmizades; rotulo: string }[] = [
  { campo: "mostrarInscricoes", rotulo: "Mostrar aos meus amigos os eventos em que estou inscrito" },
  { campo: "mostrarFavoritos", rotulo: "Mostrar aos meus amigos os eventos que favoritei" },
];

type Retorno = { tipo: "sucesso" | "erro"; mensagem: string };

export default function PrivacidadeAmigos() {
  const { estado, recarregar } = useRequisicao(buscarPrivacidade);

  return (
    <section className="mt-8 rounded-xl bg-white p-8 shadow">
      <h2 className="text-2xl font-bold">Privacidade com amigos</h2>
      <p className="mt-1 text-sm text-text-muted">Escolha o que seus amigos podem ver na página dos eventos.</p>

      {estado.situacao === "carregando" ? (
        <EstadoLista tipo="carregando" />
      ) : estado.situacao === "erro" ? (
        <EstadoLista tipo="erro" mensagem={estado.mensagem} onTentarNovamente={recarregar} />
      ) : (
        <FormularioPrivacidade inicial={estado.dados} />
      )}
    </section>
  );
}

function FormularioPrivacidade({ inicial }: { inicial: PrivacidadeAmizades }) {
  const [privacidade, setPrivacidade] = useState(inicial);
  const [salvando, setSalvando] = useState(false);
  const [retorno, setRetorno] = useState<Retorno | null>(null);

  async function salvar() {
    if (salvando) return;
    setSalvando(true);
    try {
      const { mensagem } = await salvarPrivacidade(privacidade);
      setRetorno({ tipo: "sucesso", mensagem });
    } catch (erro) {
      setRetorno({ tipo: "erro", mensagem: (erro as Error).message });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="mt-4 space-y-3">
      {retorno && (
        <Aviso
          tipo={retorno.tipo}
          titulo={retorno.tipo === "sucesso" ? "Preferências salvas" : "Não foi possível salvar"}
          mensagem={retorno.mensagem}
          onFechar={() => setRetorno(null)}
        />
      )}

      {OPCOES.map(({ campo, rotulo }) => (
        <label key={campo} className="flex cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={privacidade[campo]}
            onChange={(e) => setPrivacidade((atual) => ({ ...atual, [campo]: e.target.checked }))}
            className="h-4 w-4 accent-primary"
          />
          {rotulo}
        </label>
      ))}

      <button type="button" onClick={salvar} disabled={salvando} className={BOTAO_PRIMARIO}>
        {salvando ? "Salvando..." : "Salvar privacidade"}
      </button>
    </div>
  );
}
