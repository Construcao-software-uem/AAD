"use client";

import { useEffect, useRef } from "react";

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
      className="m-auto w-[90vw] max-w-sm rounded-2xl bg-white p-6 text-black shadow-xl backdrop:bg-black/50"
    >
      <h2 className="text-xl font-bold">{titulo}</h2>

      <p className="mt-3 text-sm text-gray-600">
        {mensagem}
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancelar}
          disabled={processando}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-100"
        >
          Cancelar
        </button>

        <button
          type="button"
          onClick={onConfirmar}
          disabled={processando}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          {textoConfirmar}
        </button>
      </div>
    </dialog>
  );
}
