"use client";

import { useCallback, useState } from "react";
import EstadoLista from "@/components/amigos/EstadoLista";
import LinhaUsuario from "@/components/amigos/LinhaUsuario";
import ModalCompartilhar from "@/components/amigos/ModalCompartilhar";
import { BOTAO_SECUNDARIO, SELO } from "@/components/amigos/estilos";
import { useRequisicao } from "@/components/amigos/useRequisicao";
import Aviso from "@/components/ui/Aviso";
import { listarAmigosNoEvento } from "@/lib/api-amigos";
import type { ParticipacaoAmigo } from "@/types/amizade";

const SELOS: Record<ParticipacaoAmigo, { rotulo: string; classe: string }> = {
  inscrito: { rotulo: "Inscrito", classe: "bg-green-100 text-green-800" },
  interessado: { rotulo: "Interessado", classe: "bg-yellow-100 text-yellow-800" },
};

type Retorno = { tipo: "sucesso" | "erro"; mensagem: string };

export default function AmigosNoEvento({ eventoId }: { eventoId: number }) {
  const carregar = useCallback(() => listarAmigosNoEvento(eventoId), [eventoId]);
  const { estado, recarregar } = useRequisicao(carregar);
  const [compartilhando, setCompartilhando] = useState(false);
  const [retorno, setRetorno] = useState<Retorno | null>(null);

  return (
    <section className="rounded-2xl bg-white p-6 text-gray-700 shadow-md">
      {retorno && (
        <Aviso
          tipo={retorno.tipo}
          titulo={retorno.tipo === "sucesso" ? "Evento compartilhado" : "Ação não realizada"}
          mensagem={retorno.mensagem}
          fixo
          onFechar={() => setRetorno(null)}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-[#05479A]">Amigos neste evento</h2>
        <button type="button" onClick={() => setCompartilhando(true)} className={BOTAO_SECUNDARIO}>
          Compartilhar com amigos
        </button>
      </div>

      {estado.situacao === "carregando" ? (
        <EstadoLista tipo="carregando" />
      ) : estado.situacao === "erro" ? (
        <EstadoLista tipo="erro" mensagem={estado.mensagem} onTentarNovamente={recarregar} />
      ) : estado.dados.length === 0 ? (
        <EstadoLista tipo="vazio" mensagem="Nenhum amigo seu demonstrou interesse neste evento ainda." />
      ) : (
        <ul className="divide-y divide-gray-200">
          {estado.dados.map((amigo) => (
            <LinhaUsuario key={amigo.id} usuario={amigo}>
              <span className={`${SELO} ${SELOS[amigo.participacao].classe}`}>
                {SELOS[amigo.participacao].rotulo}
              </span>
            </LinhaUsuario>
          ))}
        </ul>
      )}

      <ModalCompartilhar
        eventoId={eventoId}
        aberto={compartilhando}
        onFechar={() => setCompartilhando(false)}
        onConcluido={(mensagem) => {
          setCompartilhando(false);
          setRetorno({ tipo: "sucesso", mensagem });
        }}
        onErro={(mensagem) => setRetorno({ tipo: "erro", mensagem })}
      />
    </section>
  );
}
