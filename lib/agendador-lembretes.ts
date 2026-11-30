import { gerarLembretesDeEventos } from "@/services/lembretes";

const INTERVALO_MS = 60 * 60 * 1000;

declare global {
  var agendadorLembretes: NodeJS.Timeout | undefined;
}

async function executar() {
  try {
    await gerarLembretesDeEventos();
  } catch (erro) {
    console.error("Falha ao gerar lembretes de eventos:", erro);
  }
}

export function iniciarAgendadorDeLembretes() {
  if (globalThis.agendadorLembretes) return;
  globalThis.agendadorLembretes = setInterval(executar, INTERVALO_MS);
  void executar();
}
