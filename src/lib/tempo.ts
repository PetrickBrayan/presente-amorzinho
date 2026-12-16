export type Tempo = {
  anos: number;
  meses: number;
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
  totalDias: number;
  totalHoras: number;
};

/** Soma meses a uma data; se o dia não existir no mês de destino (ex.: 31), usa o último dia dele. */
function somarMeses(d: Date, n: number): Date {
  const alvo = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const ultimo = new Date(alvo.getFullYear(), alvo.getMonth() + 1, 0).getDate();
  return new Date(
    alvo.getFullYear(),
    alvo.getMonth(),
    Math.min(d.getDate(), ultimo),
    d.getHours(),
    d.getMinutes(),
    d.getSeconds(),
  );
}

/** Diferença "de calendário" entre duas datas (anos, meses e dias de verdade). */
export function tempoJuntos(inicio: Date, agora: Date): Tempo {
  if (agora < inicio) {
    return {
      anos: 0,
      meses: 0,
      dias: 0,
      horas: 0,
      minutos: 0,
      segundos: 0,
      totalDias: 0,
      totalHoras: 0,
    };
  }

  let totalMeses =
    (agora.getFullYear() - inicio.getFullYear()) * 12 + (agora.getMonth() - inicio.getMonth());
  if (somarMeses(inicio, totalMeses) > agora) totalMeses--;

  const resto = agora.getTime() - somarMeses(inicio, totalMeses).getTime();
  const seg = Math.floor(resto / 1000);

  const ms = agora.getTime() - inicio.getTime();
  return {
    anos: Math.floor(totalMeses / 12),
    meses: totalMeses % 12,
    dias: Math.floor(seg / 86_400),
    horas: Math.floor((seg % 86_400) / 3_600),
    minutos: Math.floor((seg % 3_600) / 60),
    segundos: seg % 60,
    totalDias: Math.floor(ms / 86_400_000),
    totalHoras: Math.floor(ms / 3_600_000),
  };
}

const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`;

/** "1 ano, 3 meses e 11 dias" */
export function resumoTempo(t: Tempo): string {
  const partes = [
    t.anos ? plural(t.anos, "ano", "anos") : "",
    t.meses ? plural(t.meses, "mês", "meses") : "",
    t.dias || (!t.anos && !t.meses) ? plural(t.dias, "dia", "dias") : "",
  ].filter(Boolean);
  if (partes.length <= 1) return partes[0] ?? "0 dias";
  return `${partes.slice(0, -1).join(", ")} e ${partes[partes.length - 1]}`;
}

/** 3725 → "62:05" */
export function formatarTempo(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos < 0) return "0:00";
  const s = Math.floor(segundos);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
