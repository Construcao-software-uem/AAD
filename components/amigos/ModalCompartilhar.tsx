"use client";

import { useEffect, useRef, useState } from "react";
import EstadoLista from "@/components/amigos/EstadoLista";
import { BOTAO_PRIMARIO } from "@/components/amigos/estilos";
import { useRequisicao } from "@/components/amigos/useRequisicao";
import AvatarPerfil from "@/components/perfil/AvatarPerfil";
import { compartilharEvento, listarAmigos } from "@/lib/api-amigos";

type ModalCompartilharProps = {
  eventoId: number;
  aberto: boolean;
  onFechar: () => void;
  onConcluido: (mensagem: string) => void;
  onErro: (mensagem: string) => void;
};

export default function ModalCompartilhar({ aberto, onFechar, ...props }: ModalCompartilharProps) {
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogo.current;
    if (!dialog) return;
    if (aberto && !dialog.open) dialog.showModal();
    else if (!aberto && dialog.open) dialog.close();
  }, [aberto]);

  return (
    <dialog
      ref={dialogo}
      aria-label="Compartilhar com amigos"
      onCancel={onFechar}
      className="m-auto w-[90vw] max-w-md rounded-2xl bg-white p-6 text-black shadow-xl backdrop:bg-black/50"
    >
      {aberto && <ConteudoModal onFechar={onFechar} {...props} />}
    </dialog>
  );
}

function ConteudoModal({ eventoId, onFechar, onConcluido, onErro }: Omit<ModalCompartilharProps, "aberto">) {
  const { estado, recarregar } = useRequisicao(listarAmigos);
  const [selecionados, setSelecionados] = useState<number[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState("");

  function alternar(amigoId: number) {
    setAviso("");
    setSelecionados((atuais) =>
      atuais.includes(amigoId) ? atuais.filter((id) => id !== amigoId) : [...atuais, amigoId]
    );
  }

  async function compartilhar() {
    if (enviando) return;
    if (selecionados.length === 0) {
      setAviso("Selecione pelo menos um amigo.");
      return;
    }

    setEnviando(true);
    try {
      const { mensagem } = await compartilharEvento(eventoId, selecionados);
      onConcluido(mensagem);
    } catch (erro) {
      onErro((erro as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h2 className="text-xl font-bold text-primary">Compartilhar com amigos</h2>

      {estado.situacao === "carregando" ? (
        <EstadoLista tipo="carregando" />
      ) : estado.situacao === "erro" ? (
        <EstadoLista tipo="erro" mensagem={estado.mensagem} onTentarNovamente={recarregar} />
      ) : estado.dados.length === 0 ? (
        <EstadoLista tipo="vazio" mensagem="Você ainda não tem amigos para compartilhar." />
      ) : (
        <ul className="mt-4 max-h-72 space-y-1 overflow-y-auto">
          {estado.dados.map((amigo) => (
            <li key={amigo.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-blue-50">
                <input
                  type="checkbox"
                  checked={selecionados.includes(amigo.id)}
                  onChange={() => alternar(amigo.id)}
                  className="h-4 w-4 accent-primary"
                />
                <AvatarPerfil nome={amigo.nome} fotoPerfil={amigo.fotoPerfil} tamanho="pequeno" />
                <span className="font-medium wrap-anywhere">{amigo.nome}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {aviso && <p role="alert" className="mt-3 text-sm text-red-700">{aviso}</p>}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onFechar}
          disabled={enviando}
          className="rounded-lg border border-border-default px-4 py-2 text-sm font-medium hover:bg-gray-100"
        >
          Cancelar
        </button>
        {estado.situacao === "pronto" && estado.dados.length > 0 && (
          <button type="button" onClick={compartilhar} disabled={enviando} className={BOTAO_PRIMARIO}>
            {enviando ? "Compartilhando..." : `Compartilhar${selecionados.length ? ` (${selecionados.length})` : ""}`}
          </button>
        )}
      </div>
    </>
  );
}
