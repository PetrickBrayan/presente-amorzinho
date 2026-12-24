import { lerData, type Lugar, type Pergunta, type ResultadoQuiz } from "./modelo";

/* ---------- cápsula do tempo ---------- */
export type SituacaoCapsula = { aberta: boolean; dias: number; horas: number; minutos: number };

/** A carta abre à meia-noite (horário local) do dia marcado. Data inválida = sempre trancada. */
export function situacaoCapsula(dataISO: string, agora: Date = new Date()): SituacaoCapsula {
  const alvo = lerData(dataISO);
  if (!alvo) return { aberta: false, dias: 0, horas: 0, minutos: 0 };
  const falta = alvo.getTime() - agora.getTime();
  if (falta <= 0) return { aberta: true, dias: 0, horas: 0, minutos: 0 };
  const min = Math.ceil(falta / 60000);
  return {
    aberta: false,
    dias: Math.floor(min / 1440),
    horas: Math.floor((min % 1440) / 60),
    minutos: min % 60,
  };
}

export function textoFalta(s: SituacaoCapsula): string {
  if (s.aberta) return "Pronta para abrir";
  if (s.dias > 0) return `Abre em ${s.dias} ${s.dias === 1 ? "dia" : "dias"}`;
  if (s.horas > 0) return `Abre em ${s.horas} h ${s.minutos} min`;
  return `Abre em ${s.minutos} min`;
}

/* ---------- quiz ---------- */
export const opcoesDaPergunta = (p: Pergunta) =>
  (["a", "b", "c", "d"] as const)
    .map((k) => ({ chave: k, texto: p[k] }))
    .filter((o) => o.texto.trim() !== "");

export const percentual = (acertos: number, total: number) =>
  total === 0 ? 0 : Math.round((acertos / total) * 100);

/** O resultado de maior "mínimo" que a pontuação alcança. */
export function resultadoDoQuiz(
  resultados: readonly ResultadoQuiz[],
  pct: number,
): ResultadoQuiz | undefined {
  return [...resultados].sort((a, b) => b.minimo - a.minimo).find((r) => pct >= r.minimo);
}

/* ---------- álbum ---------- */
function hashTexto(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Inclinação estável (-5° a 5°) de cada polaroid; `semente` muda ao embaralhar. */
export function inclinacao(id: string, semente = 0): number {
  return ((hashTexto(id + semente) % 101) / 100) * 10 - 5;
}

export const CORES_FITA = ["#e6c27a", "#d98fa6", "#8fc4d9", "#b7a1e0", "#a4d9a0"];
export const corDaFita = (id: string, semente = 0) =>
  CORES_FITA[hashTexto(id + "f" + semente) % CORES_FITA.length]!;

/* ---------- mapa ---------- */
export const limitar = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n));

/** Pontos da rota (viewBox 400x500) na ordem da lista de lugares. */
export const pontosDaRota = (lugares: readonly Lugar[]) =>
  lugares.map((l) => ({ x: (limitar(l.x) / 100) * 400, y: (limitar(l.y) / 100) * 500 }));
