"use client";
import Image from "next/image";

import { useState } from "react";

export default function BotaoFavorito() {
  const [favoritado, setFavoritado] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setFavoritado(!favoritado)}
      aria-label={
        favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos"
      }
      aria-pressed={favoritado}
      className={`rounded-full bg-white p-2 shadow-sm cursor-pointer ${favoritado ? "text-amber-600" : "text-slate-600"
        }`}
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
  );
}