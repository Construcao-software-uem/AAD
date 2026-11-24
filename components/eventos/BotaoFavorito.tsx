"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import PopupConfirmacao from "@/components/ui/PopupConfirmacao";
import Aviso from "@/components/ui/Aviso";

type BotaoFavoritoProps = {
  eventoId: number;
  favoritado: boolean;
  autenticado: boolean;
};

export default function BotaoFavorito({
  eventoId,
  favoritado,
  autenticado,
}: BotaoFavoritoProps) {
  const router = useRouter();

  const [popupAberto, setPopupAberto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [atualizando, iniciarAtualizacao] = useTransition();
  const [erro, setErro] = useState("");

  async function alternarFavorito() {
    if (!autenticado) {
      setPopupAberto(true);
      return;
    }

    if (enviando || atualizando) return;

    setEnviando(true);
    setErro("");

    try {
      const resposta = await fetch(
        `/api/eventos/${eventoId}/favorito`,
        {
          method: favoritado ? "DELETE" : "POST",
        }
      );

      if (!resposta.ok) {
        const dados = await resposta.json();

        setErro(dados.mensagem ?? "Não foi possível atualizar o favorito.");
        return;
      }

      iniciarAtualizacao(() => {
        router.refresh();
      });
    } catch {
      setErro("Não foi possível atualizar o favorito. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={alternarFavorito}
        disabled={enviando || atualizando}
        aria-label={
          favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos"
        }
        aria-pressed={favoritado}
        className="cursor-pointer rounded-full bg-white p-2 shadow-sm disabled:opacity-60"
      >
        <Image
          src={
            favoritado
              ? "/icons/star-filled.svg"
              : "/icons/star.svg"
          }
          alt=""
          width={20}
          height={20}
        />
      </button>

      <PopupConfirmacao
        aberto={popupAberto}
        titulo="Favoritar evento"
        mensagem="Você precisa estar logado para favoritar eventos."
        textoConfirmar="Fazer login"
        onConfirmar={() => {
          setPopupAberto(false);
          router.push("/login");
        }}
        onCancelar={() => setPopupAberto(false)}
      />

      {erro && (
        <Aviso
          tipo="erro"
          titulo="Falha ao atualizar favorito"
          mensagem={erro}
          onFechar={() => setErro("")}
          fixo
        />
      )}
    </>
  );
}