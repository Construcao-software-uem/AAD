"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const LIMITE_MOTIVO = 500;

export default function ExcluirEvento({ eventoId }: { eventoId: number }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");
  const [erroMotivo, setErroMotivo] = useState("");

  async function excluir() {
    setErro("");
    setErroMotivo("");
    setProcessando(true);

    try {
      const resposta = await fetch(`/api/admin/eventos/${eventoId}/excluir`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motivo }),
      });

      if (resposta.ok) {
        router.push("/admin/todos-os-eventos");
        router.refresh();
        return;
      }

      const corpo = await resposta.json().catch(() => null);
      const campoMotivo = corpo?.campos?.find(
        (c: { campo: string; mensagem: string }) => c.campo === "motivo"
      );

      if (campoMotivo) setErroMotivo(campoMotivo.mensagem);
      else setErro(corpo?.mensagem ?? "Não foi possível excluir o evento. Tente novamente.");
    } catch {
      setErro("Sem conexão com o servidor. Verifique sua conexão e tente novamente.");
    } finally {
      setProcessando(false);
    }
  }

  return (
    <div className="space-y-4">
      {erro && (
        <div role="alert" className="bg-red-200 rounded-xl p-4 text-sm">
          {erro}
        </div>
      )}

      {aberto ? (
        <div className="rounded-xl bg-surface p-5 shadow-sm space-y-3">
          <label htmlFor="justificativa" className="block text-sm font-medium">
            Justificativa da exclusão
          </label>
          <textarea
            id="justificativa"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            maxLength={LIMITE_MOTIVO}
            rows={4}
            className="w-full rounded-lg border border-border-default bg-surface p-2 text-sm"
            placeholder="Explique ao organizador por que o evento foi excluído"
          />
          {erroMotivo && (
            <p role="alert" className="text-sm text-red-700">
              {erroMotivo}
            </p>
          )}
          <p className="text-xs text-text-muted">
            Esta ação é permanente e também remove as inscrições do evento.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={processando}
              onClick={excluir}
              className="bg-red-600 text-white rounded-md px-4 py-2 font-semibold cursor-pointer transition hover:brightness-90 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Confirmar exclusão
            </button>
            <button
              type="button"
              disabled={processando}
              onClick={() => {
                setAberto(false);
                setMotivo("");
                setErroMotivo("");
              }}
              className="rounded-md px-4 py-2 font-semibold cursor-pointer transition hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAberto(true)}
          className="border border-error text-red-700 rounded-md px-4 py-2 font-semibold cursor-pointer transition hover:bg-red-50"
        >
          Excluir evento
        </button>
      )}
    </div>
  );
}