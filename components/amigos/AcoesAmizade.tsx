"use client";

import { useState } from "react";
import { BOTAO_PERIGO, BOTAO_PRIMARIO, BOTAO_SECUNDARIO } from "@/components/amigos/estilos";
import PopupConfirmacao from "@/components/ui/PopupConfirmacao";
import {
  cancelarSolicitacao,
  enviarSolicitacao,
  removerAmizade,
  responderSolicitacao,
} from "@/lib/api-amigos";
import type { RelacaoAmizade } from "@/types/amizade";

type AcoesAmizadeProps = {
  usuarioId: number;
  nome: string;
  relacao: RelacaoAmizade;
  solicitacaoId: number | null;
  onConcluido: (mensagem: string) => void;
  onErro: (mensagem: string) => void;
};

export default function AcoesAmizade({
  usuarioId,
  nome,
  relacao,
  solicitacaoId,
  onConcluido,
  onErro,
}: AcoesAmizadeProps) {
  const [processando, setProcessando] = useState(false);
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false);

  async function executar(acao: () => Promise<{ mensagem: string }>) {
    if (processando) return;
    setProcessando(true);
    try {
      const { mensagem } = await acao();
      onConcluido(mensagem);
    } catch (erro) {
      onErro((erro as Error).message);
    } finally {
      setProcessando(false);
      setConfirmandoRemocao(false);
    }
  }

  if (relacao === "nenhuma") {
    return (
      <button type="button" disabled={processando} onClick={() => executar(() => enviarSolicitacao(usuarioId))} className={BOTAO_PRIMARIO}>
        Adicionar
      </button>
    );
  }

  if (relacao === "enviada" && solicitacaoId !== null) {
    return (
      <button type="button" disabled={processando} onClick={() => executar(() => cancelarSolicitacao(solicitacaoId))} className={BOTAO_SECUNDARIO}>
        Cancelar solicitação
      </button>
    );
  }

  if (relacao === "recebida" && solicitacaoId !== null) {
    return (
      <>
        <button type="button" disabled={processando} onClick={() => executar(() => responderSolicitacao(solicitacaoId, "recusar"))} className={BOTAO_SECUNDARIO}>
          Recusar
        </button>
        <button type="button" disabled={processando} onClick={() => executar(() => responderSolicitacao(solicitacaoId, "aceitar"))} className={BOTAO_PRIMARIO}>
          Aceitar
        </button>
      </>
    );
  }

  if (relacao !== "amigos") return null;

  return (
    <>
      <button type="button" disabled={processando} onClick={() => setConfirmandoRemocao(true)} className={BOTAO_PERIGO}>
        Desfazer amizade
      </button>
      <PopupConfirmacao
        aberto={confirmandoRemocao}
        titulo="Desfazer amizade"
        mensagem={`${nome} deixará de ser seu amigo na plataforma.`}
        textoConfirmar={processando ? "Removendo..." : "Desfazer amizade"}
        processando={processando}
        onConfirmar={() => executar(() => removerAmizade(usuarioId))}
        onCancelar={() => setConfirmandoRemocao(false)}
      />
    </>
  );
}
