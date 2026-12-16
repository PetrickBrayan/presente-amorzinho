export const SIMBOLOS_MEMORIA = ["♥", "🌹", "💿", "✉️", "🏠", "💍", "🎶", "🌴"] as const;

export type Carta = { id: number; simbolo: string; virada: boolean; achada: boolean };

/** Embaralhamento Fisher-Yates (aceita um sorteador para ser testável). */
export function embaralhar<T>(lista: readonly T[], rnd: () => number = Math.random): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function criarBaralho(rnd: () => number = Math.random): Carta[] {
  const pares = SIMBOLOS_MEMORIA.flatMap((s) => [s, s]);
  return embaralhar(pares, rnd).map((simbolo, id) => ({
    id,
    simbolo,
    virada: false,
    achada: false,
  }));
}

export const venceu = (cartas: readonly Carta[]) => cartas.every((c) => c.achada);

/** Sorteia o próximo motivo sem repetir até todos terem aparecido. */
export function proximoIndice(total: number, vistos: readonly number[], rnd = Math.random): number {
  const restantes = Array.from({ length: total }, (_, i) => i).filter((i) => !vistos.includes(i));
  const base = restantes.length ? restantes : Array.from({ length: total }, (_, i) => i);
  return base[Math.floor(rnd() * base.length)]!;
}
