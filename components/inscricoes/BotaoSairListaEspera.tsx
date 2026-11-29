"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PopupConfirmacao from "@/components/ui/PopupConfirmacao";
import Aviso from "@/components/ui/Aviso";

type BotaoSairListaEsperaProps = {
  eventoId: number;
};

export default function BotaoSairListaEspera({
  eventoId,
}: BotaoSairListaEsperaProps) {
  const router = useRouter();

  const [aberto, setAberto] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const [feedback, setFeedback] = useState<{
    mensagem: string;
    sucesso: boolean;
  } | null>(null);

  async function sair() {
    if (enviando) return;

    setEnviando(true);

    try {
      const resposta = await fetch(
        `/api/eventos/${eventoId}/lista-espera`,
        { method: "DELETE" }
      );

      const dados = await resposta.json();

      setFeedback({
        mensagem: dados.mensagem,
        sucesso: resposta.ok,
      });

      router.refresh();
    } catch {
      setFeedback({
        mensagem: "Não foi possível sair da lista de espera. Tente novamente.",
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
      <button
        type="button"
        disabled={enviando}
        onClick={() => setAberto(true)}
        className="cursor-pointer rounded-md border border-red-600 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
      >
        Sair da lista de espera
      </button>

      <PopupConfirmacao
        aberto={aberto}
        titulo="Sair da lista de espera"
        mensagem="Tem certeza de que deseja sair da lista de espera? Você perderá sua posição na fila."
        textoConfirmar={enviando ? "Saindo..." : "Sair da lista"}
        onConfirmar={sair}
        onCancelar={() => setAberto(false)}
      />

      {feedback && (
        <Aviso
          tipo={feedback.sucesso ? "sucesso" : "erro"}
          titulo={feedback.sucesso
            ? "Você saiu da lista de espera"
            : "Falha ao sair da lista"}
          mensagem={feedback.mensagem}
          onFechar={() => setFeedback(null)}
          fixo
        />
      )}
    </>
  );
}
