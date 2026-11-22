"use client";

import { useRef, useState } from "react";
import PopupConfirmacao from "@/components/ui/PopupConfirmacao";
import Aviso from "@/components/ui/Aviso";
import type { Conta } from "@/services/contas";

type AcaoConta = "desativar" | "reativar" | "excluir";

const TITULOS: Record<AcaoConta, string> = {
  desativar: "Desativar conta",
  reativar: "Reativar conta",
  excluir: "Excluir conta",
};

const MENSAGENS: Record<AcaoConta, string> = {
  desativar: "A conta perderá o acesso à plataforma até ser reativada.",
  reativar: "A conta poderá voltar a acessar a plataforma.",
  excluir: "A conta será retirada da listagem e perderá o acesso. Os registros serão preservados no banco.",
};

export default function AcoesConta({
  conta,
  onConcluido,
}: {
  conta: Pick<Conta, "id" | "nome" | "status">;
  onConcluido: (mensagem: string) => void;
}) {
  const [acao, setAcao] = useState<AcaoConta | null>(null);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");
  const emAndamento = useRef(false);

  async function confirmar() {
    if (!acao || emAndamento.current) return;
    emAndamento.current = true;
    setProcessando(true);
    setErro("");

    try {
      const resposta = await fetch(`/api/admin/contas/${conta.id}`, {
        method: acao === "excluir" ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: acao === "excluir"
          ? undefined
          : JSON.stringify({ status: acao === "reativar" ? "ativo" : "desativado" }),
      });
      const corpo = await resposta.json().catch(() => null);
      if (!resposta.ok) {
        setErro(corpo?.mensagem ?? "Não foi possível realizar a operação.");
        return;
      }
      onConcluido(corpo?.mensagem ?? "Conta atualizada com sucesso.");
    } catch {
      setErro("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setAcao(null);
      setProcessando(false);
      emAndamento.current = false;
    }
  }

  return (
    <div className="space-y-3 border-t border-slate-100 p-5 sm:px-6">
      {erro && <Aviso tipo="erro" titulo="Operação não realizada" mensagem={erro} onFechar={() => setErro("")} />}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={processando}
          onClick={() => setAcao(conta.status === "ativo" ? "desativar" : "reativar")}
          className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-[#05479A] hover:bg-blue-50 disabled:opacity-50"
        >
          {conta.status === "ativo" ? "Desativar" : "Reativar"}
        </button>
        <button
          type="button"
          disabled={processando}
          onClick={() => setAcao("excluir")}
          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
        >
          Excluir
        </button>
      </div>
      <PopupConfirmacao
        aberto={acao !== null}
        titulo={acao ? TITULOS[acao] : ""}
        mensagem={acao ? `${conta.nome}. ${MENSAGENS[acao]}` : ""}
        textoConfirmar={processando ? "Processando..." : "Confirmar"}
        processando={processando}
        onConfirmar={confirmar}
        onCancelar={() => setAcao(null)}
      />
    </div>
  );
}
