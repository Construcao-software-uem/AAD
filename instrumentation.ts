export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { iniciarAgendadorDeLembretes } = await import("@/lib/agendador-lembretes");
  iniciarAgendadorDeLembretes();
}
