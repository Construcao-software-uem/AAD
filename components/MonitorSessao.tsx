"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const INTERVALO_RENOVACAO = 15_000;
const INTERVALO_RETENTATIVA = 5_000;
const EVENTOS_ATIVIDADE = ["pointermove", "pointerdown", "keydown", "scroll"] as const;

export default function MonitorSessao() {
  const caminho = usePathname();
  const autenticado = useRef(false);
  const ultimaRenovacao = useRef(-Infinity);

  useEffect(() => {
    if (caminho === "/login") {
      autenticado.current = false;
      ultimaRenovacao.current = -Infinity;
      return;
    }

    const controle = new AbortController();
    const { signal } = controle;
    let consultando = false;
    let temporizador: number | undefined;

    async function verificar(renovar = false) {
      if (signal.aborted || consultando) return;
      consultando = true;
      window.clearTimeout(temporizador);

      try {
        const resposta = await fetch("/api/sessao", renovar ? {
          method: "POST",
          headers: { "X-Atividade-AAD": "1" },
        } : { signal });

        if (signal.aborted) return;
        if (resposta.status === 401) {
          if (autenticado.current) {
            autenticado.current = false;
            window.location.replace("/login");
          }
          return;
        }
        if (!resposta.ok) throw new Error("Falha ao consultar a sessão");

        const { tempoRestante } = await resposta.json();
        if (signal.aborted) return;
        autenticado.current = true;
        // confirma o prazo no servidor pois outra aba pode ter renovado a sessao
        temporizador = window.setTimeout(() => void verificar(), tempoRestante);
      } catch {
        if (!signal.aborted) {
          temporizador = window.setTimeout(() => void verificar(), INTERVALO_RETENTATIVA);
        }
      } finally {
        consultando = false;
      }
    }

    function registrarAtividade(evento: Event) {
      if (!evento.isTrusted || !autenticado.current || consultando) return;
      const agora = performance.now();
      if (agora - ultimaRenovacao.current >= INTERVALO_RENOVACAO) {
        ultimaRenovacao.current = agora;
        void verificar(true);
      }
    }

    function verificarAoVoltar() {
      if (document.visibilityState === "visible") void verificar();
    }

    void verificar();
    for (const evento of EVENTOS_ATIVIDADE) {
      window.addEventListener(evento, registrarAtividade, { passive: true, capture: true, signal });
    }
    document.addEventListener("visibilitychange", verificarAoVoltar, { signal });
    window.addEventListener("pageshow", verificarAoVoltar, { signal });

    return () => {
      controle.abort();
      window.clearTimeout(temporizador);
    };
  }, [caminho]);

  return null;
}
