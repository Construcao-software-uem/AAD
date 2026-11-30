"use client";

import { useEffect, useRef } from "react";

type Props = {
  eventoId: number;
};

export default function RegistroVisualizacao({ eventoId }: Props) {
  const registrada = useRef<number | null>(null);

  useEffect(() => {
    function registrar() {
      if (document.visibilityState !== "visible") return;

      if (registrada.current === eventoId) return;

      registrada.current = eventoId;

      fetch(`/api/eventos/${eventoId}/visualizacao`, {
        method: "POST",
        headers: {
          "X-Visualizacao-AAD": "1",
        },
      }).catch(console.error);
    }

    registrar();

    document.addEventListener("visibilitychange", registrar);

    return () => {
      document.removeEventListener("visibilitychange", registrar);
    };
  }, [eventoId]);

  return null;
}