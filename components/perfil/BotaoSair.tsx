"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PopupConfirmacao from "@/components/ui/PopupConfirmacao";

export default function BotaoSair() {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);

  async function sair() {
    const resposta = await fetch("/api/logout", {
      method: "POST",
    });

    if (!resposta.ok) return;

    setAberto(false);
    router.replace("/login");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="cursor-pointer rounded-full border border-red-600 px-5 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
      >
        Sair da conta
      </button>

      <PopupConfirmacao
        aberto={aberto}
        titulo="Sair da conta"
        mensagem="Tem certeza de que deseja sair da sua conta?"
        textoConfirmar="Sair"
        onConfirmar={sair}
        onCancelar={() => setAberto(false)}
      />
    </>
  );
}