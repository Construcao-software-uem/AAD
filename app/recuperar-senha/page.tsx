"use client";

import { useState } from "react";
import Image from "next/image";
import CartaoRecuperacao from "@/components/cartao-recuperacao";

export default function RecuperarSenhaPage() {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [solicitacaoEnviada, setSolicitacaoEnviada] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando) return;

    const dados = new FormData(event.currentTarget);
    const email = String(dados.get("email") ?? "").trim();

    setErro("");
    setEnviando(true);

    try {
      const resposta = await fetch("/api/recuperacao-senha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!resposta.ok) {
        const corpo = await resposta.json().catch(() => null);
        setErro(
          typeof corpo?.mensagem === "string"
            ? corpo.mensagem
            : "Não foi possível solicitar a recuperação. Tente novamente."
        );
        return;
      }

      setSolicitacaoEnviada(true);
    } catch {
      setErro("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <CartaoRecuperacao
      titulo="Recuperar senha"
      descricao="Informe o e-mail da sua conta para receber um link de redefinição."
    >
      <div role="status">
        {solicitacaoEnviada && (
          <p className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-[#05479A]">
            Se o e-mail estiver cadastrado, você receberá as instruções para
            redefinir sua senha.
          </p>
        )}
      </div>

      {!solicitacaoEnviada && (
        <form onSubmit={handleSubmit} className="space-y-5">
          {erro && (
            <p role="alert" className="rounded-xl bg-red-100 p-4 text-sm text-red-800">
              {erro}
            </p>
          )}

          <div>
            <label htmlFor="email" className="mb-2 block">
              E-mail institucional ou pessoal
            </label>
            <div className="relative">
              <Image
                src="/icons/mail.svg"
                alt=""
                width={20}
                height={20}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
              />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={255}
                disabled={enviando}
                className="w-full rounded-md border border-gray-300 bg-white p-3 pl-10 shadow-sm focus:outline-2 focus:outline-[#05479A] disabled:opacity-60"
                onChange={() => setErro("")}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full cursor-pointer rounded-md bg-[#05479A] p-3 font-semibold text-white shadow-sm transition hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? "Enviando..." : "Enviar link de recuperação"}
          </button>
        </form>
      )}

    </CartaoRecuperacao>
  );
}
