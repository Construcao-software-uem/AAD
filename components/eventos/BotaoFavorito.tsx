"use client";

import Image from "next/image";
import { useState, useTransition, useOptimistic } from "react";
import { useRouter } from "next/navigation";
import PopupConfirmacao from "@/components/ui/PopupConfirmacao";
import Aviso from "@/components/ui/Aviso";

type BotaoFavoritoProps = {
  eventoId: number;
  favoritado: boolean;
  autenticado: boolean;
  redirecionarAoRemover?: string;
};

export default function BotaoFavorito({
  eventoId,
  favoritado,
  autenticado,
  redirecionarAoRemover,
}: BotaoFavoritoProps) {
  const router = useRouter();

  const [popupAberto, setPopupAberto] = useState(false);
  const [atualizando, iniciarAtualizacao] = useTransition();
  const [erro, setErro] = useState("");
  const [favoritadoExibido, definirFavoritoOtimista] =
    useOptimistic(favoritado);

  function alternarFavorito() {
    if (!autenticado) {
      setPopupAberto(true);
      return;
    }

    if (atualizando) return;

    iniciarAtualizacao(async () => {
      definirFavoritoOtimista(!favoritado);
      setErro("");

      try {
        const resposta = await fetch(
          `/api/eventos/${eventoId}/favorito`,
          { method: favoritado ? "DELETE" : "POST" }
        );

        if (!resposta.ok) {
          const dados = await resposta.json();
          setErro(dados.mensagem ?? "Não foi possível atualizar o favorito.");
          return;
        }

        if (favoritado && redirecionarAoRemover) {
          window.location.replace(redirecionarAoRemover);
          return;
        }
        iniciarAtualizacao(() => router.refresh());
      } catch {
        setErro("Não foi possível atualizar o favorito. Tente novamente.");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={alternarFavorito}
        disabled={atualizando}
        aria-label={
          favoritadoExibido
            ? "Remover dos favoritos"
            : "Adicionar aos favoritos"
        }
        aria-pressed={favoritadoExibido}
        className="cursor-pointer rounded-full bg-white p-2 shadow-sm disabled:opacity-100"
      >
        <Image
          src={
            favoritadoExibido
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