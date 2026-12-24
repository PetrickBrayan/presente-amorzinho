import { useId, type CSSProperties } from "react";

/**
 * Morcego com anatomia: membrana com gradiente, ossos das asas, orelhas, corpo com pelagem e
 * cauda. As cores vêm das variáveis --bat-* (styles.css) e as asas batem pela classe .bat-wing.
 */
export function Morcego({
  className,
  style,
}: {
  className?: string | undefined;
  style?: CSSProperties | undefined;
}) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 200 110"
      className={`bat-anatomy ${className ?? ""}`}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={id} cx="75%" cy="25%" r="90%">
          <stop offset="0" stopColor="var(--bat-membrane-light)" />
          <stop offset="0.65" stopColor="var(--bat-membrane)" />
          <stop offset="1" stopColor="var(--bat-body)" />
        </radialGradient>
      </defs>
      {[false, true].map((direita) => (
        <g key={String(direita)} transform={direita ? "translate(200 0) scale(-1 1)" : undefined}>
          <g className="bat-wing">
            <path
              d="M99 48 Q72 18 12 7 Q21 24 8 49 Q28 40 37 64 Q52 48 62 79 Q75 64 91 86 L100 64Z"
              fill={`url(#${id})`}
              stroke="var(--bat-edge)"
              strokeWidth="1.2"
            />
            <path
              d="M98 50 Q63 24 12 7 M97 52 Q48 34 8 49 M97 55 Q56 44 37 64 M97 58 Q73 53 62 79 M97 62 L91 86"
              fill="none"
              stroke="var(--bat-bone)"
              strokeWidth="1.1"
            />
          </g>
        </g>
      ))}
      <path
        d="M94 75 L88 92 L100 86 L112 92 L106 75"
        fill="var(--bat-membrane)"
        stroke="var(--bat-edge)"
      />
      <ellipse cx="100" cy="61" rx="9" ry="23" fill="var(--bat-body)" />
      <path
        d="M92 44 L90 26 L98 35 L102 35 L110 26 L108 44Z"
        fill="var(--bat-body)"
        stroke="var(--bat-edge)"
      />
      <ellipse cx="100" cy="43" rx="9" ry="10" fill="var(--bat-body)" />
      <path
        d="M97 53 L96 74 M102 52 L104 70"
        stroke="var(--bat-fur)"
        strokeWidth="1.4"
        opacity="0.7"
      />
    </svg>
  );
}

/** Um morcego da revoada que sai quando ela "se transforma". */
export type Rajada = {
  id: number;
  /** altura na seção, em % */
  topo: number;
  largura: number;
  altura: number;
  atraso: number;
  duracao: number;
  /** duração de uma batida de asa, em segundos */
  asa: number;
  /** quanto sobe durante o voo, em px (negativo = sobe) */
  subida: number;
  opacidade: number;
};

/** Revoada de 12 morcegos com tamanhos, alturas e velocidades diferentes (dá profundidade). */
export function criarRajada(inicio: number, quantidade = 12): Rajada[] {
  return Array.from({ length: quantidade }, (_, i) => ({
    id: inicio + i + 1,
    topo: 8 + i * 6,
    largura: 58 + (i % 4) * 26,
    altura: 32 + (i % 4) * 14,
    atraso: i * 0.12,
    duracao: 3.6 + (i % 3) * 0.45,
    asa: 0.22 + (i % 4) * 0.045,
    subida: -35 - (i % 4) * 28,
    opacidade: 0.55 + (i % 4) * 0.13,
  }));
}

const AMBIENTE = [
  { y: 8, dur: 16, esc: 0.9, volta: false, atraso: 0 },
  { y: 22, dur: 22, esc: 0.6, volta: true, atraso: 5 },
  { y: 40, dur: 19, esc: 1.1, volta: false, atraso: 9 },
  { y: 56, dur: 26, esc: 0.7, volta: true, atraso: 2 },
  { y: 70, dur: 21, esc: 0.85, volta: false, atraso: 13 },
];

/** Camada de morcegos: alguns sempre voando + a revoada que sai ao tocar no botão. */
export function Enxame({ rajada, onFim }: { rajada: Rajada[]; onFim: (id: number) => void }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
      {AMBIENTE.map((b, i) => (
        <span
          key={`a${i}`}
          className={`morcego-voo ambiente ${b.volta ? "volta" : ""}`}
          style={
            {
              "--y": `${b.y}%`,
              "--dur": `${b.dur}s`,
              "--esc": b.esc,
              "--atraso": `${b.atraso}s`,
              "--wing-duration": `${0.26 + (i % 3) * 0.04}s`,
            } as CSSProperties
          }
        >
          <Morcego className="morcego" style={b.volta ? { transform: "scaleX(-1)" } : undefined} />
        </span>
      ))}
      {rajada.map((b) => (
        <span
          key={b.id}
          className="bat-flight absolute"
          onAnimationEnd={(e) => e.target === e.currentTarget && onFim(b.id)}
          style={
            {
              top: `${b.topo}%`,
              width: `${b.largura}px`,
              height: `${b.altura}px`,
              animationDelay: `${b.atraso}s`,
              "--bat-duration": `${b.duracao}s`,
              "--wing-duration": `${b.asa}s`,
              "--bat-rise": `${b.subida}px`,
              "--bat-opacity": b.opacidade,
            } as CSSProperties
          }
        >
          <Morcego className="h-full w-full" />
        </span>
      ))}
    </div>
  );
}
