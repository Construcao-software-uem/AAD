"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PopupConfirmacao from "@/components/ui/PopupConfirmacao";
import Aviso from "@/components/ui/Aviso";

type BotaoCancelarInscricaoProps = {
  eventoId: number;
  podeCancelar: boolean;
};

export default function BotaoCancelarInscricao({
  eventoId,
  podeCancelar,
}: BotaoCancelarInscricaoProps) {
  const router = useRouter();

  const [aberto, setAberto] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const [feedback, setFeedback] = useState<{
    mensagem: string;
    sucesso: boolean;
  } | null>(null);

  async function cancelar() {
    if (enviando) return;

    setEnviando(true);

    try {
      const resposta = await fetch(
        `/api/eventos/${eventoId}/inscricao`,
        { method: "DELETE" }
      );

      const dados = await resposta.json();

      setFeedback({
        mensagem: dados.mensagem,
        sucesso: resposta.ok,
      });

      if (resposta.ok) {
        router.refresh();
      }
    } catch {
      setFeedback({
        mensagem: "Não foi possível cancelar a inscrição. Tente novamente.",
        sucesso: false,
      });
    } finally {
      setAberto(false);
      setEnviando(false);
    }
  }

  useEffect(() => {
    if (!feedback?.sucesso) return;

    const timer = setTimeout(() => setFeedback(null), 4000);

    return () => clearTimeout(timer);
  }, [feedback]);

  return (
    <>
      {podeCancelar && (
        <button
          type="button"
          disabled={enviando}
          onClick={() => setAberto(true)}
          className="cursor-pointer rounded-md border border-red-600 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
        >
          Cancelar inscrição
        </button>
      )}

      <PopupConfirmacao
        aberto={aberto}
        titulo="Cancelar inscrição"
        mensagem="Tem certeza de que deseja cancelar sua inscrição neste evento?"
        textoConfirmar={enviando ? "Cancelando..." : "Confirmar cancelamento"}
        onConfirmar={cancelar}
        onCancelar={() => setAberto(false)}
      />

      {feedback && (
        <Aviso
          tipo={feedback.sucesso ? "sucesso" : "erro"}
          titulo={feedback.sucesso
            ? "Inscrição cancelada"
            : "Falha no cancelamento"}
          mensagem={feedback.mensagem}
          onFechar={() => setFeedback(null)}
          fixo
        />
      )}
    </>
  );
}