export const DESCRICAO_MINIMA = 100;
export const DESCRICAO_MAXIMA = 2000;
export const MESES_PARA_INICIO = 6;
export const MESES_DE_DURACAO = 3;

const calendario = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dataAtualEvento() {
  return calendario.format(new Date());
}

export function dataHoraValida(valor: unknown): valor is string {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)) {
    return false;
  }

  const data = new Date(`${valor}:00Z`);
  return !valor.startsWith("0000-") &&
    Number.isFinite(data.getTime()) &&
    data.toISOString() === `${valor}:00.000Z`;
}

export function somarMeses(dataHora: string, meses: number) {
  const data = new Date(`${dataHora}:00Z`);
  const diaOriginal = data.getUTCDate();
  data.setUTCDate(1);
  data.setUTCMonth(data.getUTCMonth() + meses + 1, 0);
  data.setUTCDate(Math.min(diaOriginal, data.getUTCDate()));
  return data.toISOString().slice(0, 16);
}
