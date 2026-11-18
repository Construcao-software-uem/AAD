"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const LIMITE_MOTIVO = 500;

export default function AcoesModeracao({ eventoId }: { eventoId: number }) {
  const router = useRouter();
  const [rejeitando, setRejeitando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");
  const [erroMotivo, setErroMotivo] = useState("");

  async function enviar(acao: "aprovar" | "rejeitar") {
    setErro("");
    setErroMotivo("");
    setProcessando(true);

    try {
      const resposta = await fetch(`/api/admin/eventos/${eventoId}/${acao}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(acao === "rejeitar" ? { motivo } : {}),
      });

      if (resposta.ok) {
        router.push("/admin/eventos");
        router.refresh();
        return;
      }

      const corpo = await resposta.json().catch(() => null);
      const campoMotivo = corpo?.campos?.find(
        (c: { campo: string; mensagem: string }) => c.campo === "motivo"
      );

      if (campoMotivo) {
        setErroMotivo(campoMotivo.mensagem);
      } else {
        setErro(corpo?.mensagem ?? "Não foi possível registrar a decisão. Tente novamente.");
      }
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

      {rejeitando ? (
        <div className="rounded-xl bg-slate-50 p-5 shadow-sm space-y-3">
          <label htmlFor="motivo" className="block text-sm font-medium">
            Motivo da rejeição
          </label>
          <textarea
            id="motivo"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            maxLength={LIMITE_MOTIVO}
            rows={4}
            className="w-full rounded-md border border-gray-300 p-2 text-sm"
            placeholder="Explique ao organizador por que o evento foi rejeitado"
          />
          {erroMotivo && (
            <p role="alert" className="text-sm text-red-700">
              {erroMotivo}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              disabled={processando}
              onClick={() => enviar("rejeitar")}
              className="border border-red-600 text-red-700 rounded-md px-4 py-2 font-semibold cursor-pointer transition hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Confirmar rejeição
            </button>
            <button
              type="button"
              disabled={processando}
              onClick={() => {
                setRejeitando(false);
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
        <div className="flex gap-2">
          <button
            type="button"
            disabled={processando}
            onClick={() => enviar("aprovar")}
            className="bg-[#05479A] text-white rounded-md px-4 py-2 font-semibold cursor-pointer transition hover:brightness-90 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Aprovar
          </button>
          <button
            type="button"
            disabled={processando}
            onClick={() => setRejeitando(true)}
            className="border border-red-600 text-red-700 rounded-md px-4 py-2 font-semibold cursor-pointer transition hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Rejeitar
          </button>
        </div>
      )}
    </div>
  );
}