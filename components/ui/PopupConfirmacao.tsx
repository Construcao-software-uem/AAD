"use client";

import { useEffect, useRef } from "react";
import Botao from "@/components/ui/Botao";

type PopupConfirmacaoProps = {
  aberto: boolean;
  titulo: string;
  mensagem: string;
  textoConfirmar: string;
  processando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
};

export default function PopupConfirmacao({
  aberto,
  titulo,
  mensagem,
  textoConfirmar,
  processando = false,
  onConfirmar,
  onCancelar,
}: PopupConfirmacaoProps) {
  const popup = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = popup.current;

    if (!dialog) return;

    if (aberto && !dialog.open) {
      dialog.showModal();
    } else if (!aberto && dialog.open) {
      dialog.close();
    }
  }, [aberto]);

  return (
    <dialog
      ref={popup}
      onCancel={(event) => {
        if (processando) event.preventDefault();
        else onCancelar();
      }}
      aria-label={titulo}
      className="m-auto w-[90vw] max-w-sm rounded-2xl bg-surface p-6 text-foreground shadow-lg backdrop:bg-black/50"
    >
      <h2 className="text-xl font-bold">{titulo}</h2>

      <p className="mt-3 text-sm text-text-muted">
        {mensagem}
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <Botao variante="neutro" onClick={onCancelar} disabled={processando}>
          Cancelar
        </Botao>

        <Botao variante="perigo" onClick={onConfirmar} disabled={processando}>
          {textoConfirmar}
        </Botao>
      </div>
    </dialog>
  );
}
