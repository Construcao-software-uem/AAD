"use client";

import { use, useState } from "react";
import Link from "next/link";
import CartaoRecuperacao from "@/components/cartao-recuperacao";
import {
  SENHA_MAXIMA,
  SENHA_MINIMA,
  removerNulos,
  validarSenha,
  validarConfirmacaoSenha,
} from "@/services/validacao-usuario";
import type { ErroCampo } from "@/types/usuario";

export default function FormularioRedefinicao({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = use(searchParams);
  const [enviando, setEnviando] = useState(false);
  const [senhaRedefinida, setSenhaRedefinida] = useState(false);
  const [erro, setErro] = useState("");
  const [errosCampos, setErrosCampos] = useState<ErroCampo[]>([]);
  const formatoTokenValido = typeof token === "string" && /^[0-9a-f]{64}$/.test(token);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando) return;

    const dados = new FormData(event.currentTarget);
    const senha = String(dados.get("senha") ?? "");
    const senhaConfirmada = String(dados.get("senhaConfirmada") ?? "");
    const erros = removerNulos([
      validarSenha(senha),
      validarConfirmacaoSenha(senha, senhaConfirmada),
    ]);
    setErro("");
    setErrosCampos(erros);

    if (erros.length > 0) {
      const campo = event.currentTarget.querySelector<HTMLInputElement>(
        `[name="${erros[0].campo}"]`
      );
      campo?.focus();
      return;
    }

    setEnviando(true);
    try {
      const resposta = await fetch("/api/redefinir-senha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, senha, senhaConfirmada }),
      });

      if (!resposta.ok) {
        const corpo = await resposta.json().catch(() => null);
        setErro(
          typeof corpo?.mensagem === "string"
            ? corpo.mensagem
            : "Não foi possível redefinir a senha. Tente novamente."
        );
        return;
      }

      setSenhaRedefinida(true);
    } catch {
      setErro("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <CartaoRecuperacao
      titulo="Redefinir senha"
      descricao="Escolha uma nova senha para acessar sua conta."
    >
      <div role="status">
        {senhaRedefinida && (
          <p className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-[#05479A]">
            Senha redefinida com sucesso! Você já pode entrar com a nova senha.
          </p>
        )}
      </div>

      {!formatoTokenValido && (
        <p role="alert" className="rounded-xl bg-red-100 p-4 text-sm text-red-800">
          Link inválido. Solicite uma nova recuperação de senha.
        </p>
      )}

      {formatoTokenValido && !senhaRedefinida && (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {erro && (
            <p role="alert" className="rounded-xl bg-red-100 p-4 text-sm text-red-800">
              {erro}
            </p>
          )}

          <p id="regra-senha" className="text-sm text-gray-600">
            Use uma senha de {SENHA_MINIMA} a {SENHA_MAXIMA} caracteres.
          </p>
          {[
            { nome: "senha", label: "Nova senha" },
            { nome: "senhaConfirmada", label: "Confirme a nova senha" },
          ].map(({ nome, label }) => {
            const erroCampo = errosCampos.find((item) => item.campo === nome);
            return (
              <div key={nome}>
                <label htmlFor={nome} className="mb-2 block">
                  {label}
                </label>
                <input
                  id={nome}
                  name={nome}
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={enviando}
                  aria-invalid={Boolean(erroCampo)}
                  aria-describedby={`regra-senha erro-${nome}`}
                  onChange={() => {
                    setErrosCampos([]);
                    setErro("");
                  }}
                  className="w-full rounded-md border border-gray-300 bg-white p-3 shadow-sm focus:outline-2 focus:outline-[#05479A] disabled:opacity-60"
                />
                <p
                  id={`erro-${nome}`}
                  className="mt-1 text-sm text-red-800"
                  aria-live="polite"
                >
                  {erroCampo?.mensagem}
                </p>
              </div>
            );
          })}

          <button
            type="submit"
            disabled={enviando}
            className="w-full cursor-pointer rounded-md bg-[#05479A] p-3 font-semibold text-white shadow-sm transition hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      )}

      {!senhaRedefinida && (
        <Link
          href="/recuperar-senha"
          className="mt-6 block text-center text-sm font-semibold text-[#05479A] hover:underline"
        >
          Solicitar novo link
        </Link>
      )}
    </CartaoRecuperacao>
  );
}
