import type { CSSProperties } from "react";

/** Silhueta de morcego com asas que batem (a cor vem de `currentColor`). */
export function Morcego({
  className,
  style,
}: {
  className?: string | undefined;
  style?: CSSProperties | undefined;
}) {
  return (
    <svg viewBox="0 0 64 32" className={className} style={style} aria-hidden="true">
      <g className="asa asa-e">
        <path
          d="M30 17 C24 7 12 5 1 13 C7 13 9 17 13 19 C15 17 19 17 21 21 C25 19 28 20 30 24 Z"
          fill="currentColor"
        />
      </g>
      <g className="asa asa-d">
        <path
          d="M34 17 C40 7 52 5 63 13 C57 13 55 17 51 19 C49 17 45 17 43 21 C39 19 36 20 34 24 Z"
          fill="currentColor"
        />
      </g>
      <ellipse cx="32" cy="19" rx="3.6" ry="7" fill="currentColor" />
      <circle cx="32" cy="11" r="3.4" fill="currentColor" />
      <path d="M29.6 9.2 L28.6 4.6 L31.4 8 Z M34.4 9.2 L35.4 4.6 L32.6 8 Z" fill="currentColor" />
    </svg>
  );
}

export type Rajada = {
  id: number;
  y: number;
  dur: number;
  esc: number;
  volta: boolean;
  atraso: number;
};

const AMBIENTE = [
  { y: 8, dur: 16, esc: 0.9, volta: false, atraso: 0 },
  { y: 22, dur: 22, esc: 0.6, volta: true, atraso: 5 },
  { y: 40, dur: 19, esc: 1.1, volta: false, atraso: 9 },
  { y: 56, dur: 26, esc: 0.7, volta: true, atraso: 2 },
  { y: 70, dur: 21, esc: 0.85, volta: false, atraso: 13 },
];

/** Camada de morcegos: alguns sempre voando + os que saem quando ela "se transforma". */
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
            } as CSSProperties
          }
        >
          <Morcego className="morcego" style={b.volta ? { transform: "scaleX(-1)" } : undefined} />
        </span>
      ))}
      {rajada.map((b) => (
        <span
          key={b.id}
          className={`morcego-voo ${b.volta ? "volta" : ""}`}
          onAnimationEnd={(e) => e.target === e.currentTarget && onFim(b.id)}
          style={
            {
              "--y": `${b.y}%`,
              "--dur": `${b.dur}s`,
              "--esc": b.esc,
              "--atraso": `${b.atraso}s`,
            } as CSSProperties
          }
        >
          <Morcego className="morcego" style={b.volta ? { transform: "scaleX(-1)" } : undefined} />
        </span>
      ))}
    </div>
  );
}
