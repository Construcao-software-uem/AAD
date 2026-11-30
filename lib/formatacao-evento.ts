function formatarData(dataHora: string): string {
  const [ano, mes, dia] = dataHora.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

export function formatarPeriodoEvento(
  inicio: string,
  fim: string
): string {
  const dataInicio = inicio.slice(0, 10);
  const dataFim = fim.slice(0, 10);

  if (dataInicio === dataFim) {
    return formatarData(inicio);
  }

  const mesmoMesEAno =
    dataInicio.slice(0, 7) === dataFim.slice(0, 7);

  if (mesmoMesEAno) {
    const diaInicio = dataInicio.slice(8, 10);
    return `${diaInicio} a ${formatarData(fim)}`;
  }

  return `${formatarData(inicio)} a ${formatarData(fim)}`;
}

export function formatarHorarioEvento(
  inicio: string,
  fim: string
): string {
  return `${inicio.slice(11, 16)} às ${fim.slice(11, 16)}`;
} 