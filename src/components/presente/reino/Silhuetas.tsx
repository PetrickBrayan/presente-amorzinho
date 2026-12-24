/*
 * Ilustrações originais do reino (SVG), todas em coordenadas relativas a um ponto-base
 * para poderem ser posicionadas e escaladas: <Castelo x y s />, <Casal .../>, etc.
 * Palco: viewBox 0 0 400 500.
 */
import type { ReactNode } from "react";

const OURO = "#d9b872";
const CREME = "#f3ead7";

/* ---------- céu ---------- */
const ESTRELAS = (() => {
  let seed = 7;
  const r = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 60 }, () => ({
    x: r() * 400,
    y: r() * 340,
    r: 0.6 + r() * 1.4,
    d: r() * 4,
  }));
})();

export function Estrelas({ quantidade = 60 }: { quantidade?: number }) {
  return (
    <g>
      {ESTRELAS.slice(0, quantidade).map((e, i) => (
        <circle
          key={i}
          cx={e.x}
          cy={e.y}
          r={e.r}
          fill={CREME}
          className="twinkle"
          style={{ animationDelay: `${e.d}s` }}
        />
      ))}
    </g>
  );
}

export function Lua({ x = 320, y = 90, r = 28 }: { x?: number; y?: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.9} fill={CREME} opacity={0.07} />
      <circle cx={x} cy={y} r={r * 1.4} fill={CREME} opacity={0.1} />
      <circle cx={x} cy={y} r={r} fill="#f7efd9" />
      <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.22} fill="#e4d7b8" opacity={0.7} />
      <circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 0.14} fill="#e4d7b8" opacity={0.7} />
    </g>
  );
}

export function Nuvens({
  y,
  classe,
  cor = "#4a3270",
  opacidade = 0.55,
}: {
  y: number;
  classe: string;
  cor?: string;
  opacidade?: number;
}) {
  return (
    <g className={classe} opacity={opacidade} fill={cor}>
      <ellipse cx={0} cy={y} rx={70} ry={14} />
      <ellipse cx={30} cy={y - 10} rx={40} ry={14} />
      <ellipse cx={250} cy={y + 40} rx={90} ry={16} />
      <ellipse cx={290} cy={y + 28} rx={46} ry={16} />
      <ellipse cx={520} cy={y - 20} rx={64} ry={12} />
    </g>
  );
}

/* ---------- castelo (base em y=0, centrado em x=0, ~230 de largura, ~200 de altura) ---------- */
function Torre({
  x,
  y,
  w,
  h,
  teto,
  bandeira,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  teto: number;
  bandeira?: boolean;
}) {
  const meio = x + w / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#1b1240" />
      <polygon points={`${x - 6},${y} ${meio},${y - teto} ${x + w + 6},${y}`} fill="#5a1a3a" />
      <polygon
        points={`${meio},${y - teto} ${x + w + 6},${y} ${meio + 2},${y}`}
        fill="#000"
        opacity={0.18}
      />
      {bandeira && (
        <g>
          <line
            x1={meio}
            y1={y - teto}
            x2={meio}
            y2={y - teto - 18}
            stroke={OURO}
            strokeWidth={1.5}
          />
          <polygon
            points={`${meio},${y - teto - 18} ${meio + 14},${y - teto - 13} ${meio},${y - teto - 8}`}
            fill={OURO}
            className="bandeira"
          />
        </g>
      )}
    </g>
  );
}

function Janela({ x, y, atraso = 0 }: { x: number; y: number; atraso?: number }) {
  return (
    <rect
      x={x}
      y={y}
      width={7}
      height={13}
      rx={3}
      fill="#ffd77a"
      className="janela"
      style={{ animationDelay: `${atraso}s` }}
    />
  );
}

export function Castelo({
  x,
  y,
  s = 1,
  luzes = true,
}: {
  x: number;
  y: number;
  s?: number;
  luzes?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Torre x={-112} y={-70} w={24} h={70} teto={40} />
      <Torre x={88} y={-70} w={24} h={70} teto={40} />
      <Torre x={-78} y={-110} w={32} h={110} teto={55} bandeira />
      <Torre x={46} y={-110} w={32} h={110} teto={55} bandeira />
      <rect x={-46} y={-92} width={92} height={92} fill="#1b1240" />
      <Torre x={-14} y={-150} w={28} h={64} teto={52} bandeira />
      <path d="M-14 -92 H14 V-86 H-14 Z" fill="#2a1a5a" />
      {luzes && (
        <g>
          <Janela x={-4} y={-136} />
          <Janela x={-66} y={-96} atraso={0.6} />
          <Janela x={-66} y={-66} atraso={1.1} />
          <Janela x={59} y={-96} atraso={0.3} />
          <Janela x={59} y={-66} atraso={0.9} />
          <Janela x={-32} y={-60} atraso={1.4} />
          <Janela x={25} y={-60} atraso={0.2} />
          <Janela x={-109} y={-40} atraso={0.8} />
          <Janela x={102} y={-40} atraso={1.3} />
        </g>
      )}
      <path d="M-13 0 V-26 a13 13 0 0 1 26 0 V0 Z" fill="#ffd77a" opacity={0.95} />
      <path d="M-13 0 V-26 a13 13 0 0 1 26 0 V0 Z" fill="none" stroke="#5a1a3a" strokeWidth={2} />
    </g>
  );
}

/* ---------- casal (pés em y=0, príncipe à esquerda, princesa à direita; ~110 de altura) ---------- */
export function Casal({
  x,
  y,
  s = 1,
  vestido,
}: {
  x: number;
  y: number;
  s?: number;
  vestido: string;
}) {
  const pele = "#ecd0b2";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* sombra */}
      <ellipse cx={8} cy={1} rx={46} ry={4} fill="#000" opacity={0.3} />

      {/* príncipe */}
      <polygon points="-28,-88 -42,-26 -24,-26 -24,-80" fill="#8a2142" />
      <rect x={-27} y={-48} width={8} height={48} rx={2} fill="#141c36" />
      <rect x={-17} y={-48} width={8} height={48} rx={2} fill="#141c36" />
      <polygon points="-28,-88 -8,-88 -6,-46 -30,-46" fill="#233f73" />
      <line x1={-19} y1={-88} x2={-18} y2={-46} stroke={OURO} strokeWidth={1.2} />
      <rect x={-30} y={-54} width={24} height={4} fill={OURO} opacity={0.85} />
      <circle cx={-18} cy={-97} r={7.5} fill={pele} />
      <path d="M-26 -99 Q-24 -108 -17 -106 Q-10 -106 -10 -98 Q-14 -103 -26 -99 Z" fill="#2b1a10" />

      {/* princesa */}
      <ellipse cx={20} cy={-96} rx={11} ry={10} fill="#3b2416" />
      <rect x={13} y={-92} width={14} height={14} rx={5} fill="#3b2416" />
      <circle cx={19} cy={-96} r={7.5} fill={pele} />
      <polygon points="12,-103 15,-110 19,-104 23,-110 26,-103" fill={OURO} />
      <polygon points="11,-88 27,-88 24,-60 14,-60" fill={vestido} />
      <path d="M14 -60 L24 -60 L48 0 L-10 0 Z" fill={vestido} />
      <path d="M19 -60 L24 -60 L48 0 L22 0 Z" fill="#fff" opacity={0.16} />
      <path d="M14 -60 L-10 0 L4 0 Z" fill="#000" opacity={0.12} />
      <line x1={-10} y1={-1} x2={48} y2={-1} stroke={OURO} strokeWidth={2} />
      <rect x={13} y={-62} width={12} height={3} fill={OURO} />

      {/* mãos dadas */}
      <path
        d="M-10 -80 Q0 -70 11 -76"
        stroke={pele}
        strokeWidth={3.2}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

/* ---------- carruagem (centrada em x=0, rodas em y=0) ---------- */
export function Carruagem({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const roda = (cx: number) => (
    <g>
      <circle cx={cx} cy={0} r={15} fill="none" stroke="#8a6a2a" strokeWidth={3} />
      <circle cx={cx} cy={0} r={3} fill="#8a6a2a" />
      {[0, 45, 90, 135].map((a) => (
        <line
          key={a}
          x1={cx - 15 * Math.cos((a * Math.PI) / 180)}
          y1={-15 * Math.sin((a * Math.PI) / 180)}
          x2={cx + 15 * Math.cos((a * Math.PI) / 180)}
          y2={15 * Math.sin((a * Math.PI) / 180)}
          stroke="#8a6a2a"
          strokeWidth={1.5}
        />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* rastro de brilho */}
      <path
        d="M-50 -22 Q-110 -10 -170 -34"
        stroke={OURO}
        strokeWidth={2}
        fill="none"
        strokeDasharray="2 8"
        strokeLinecap="round"
        opacity={0.7}
      />
      <path
        d="M-50 -10 Q-120 10 -190 -6"
        stroke={CREME}
        strokeWidth={1.5}
        fill="none"
        strokeDasharray="1 9"
        strokeLinecap="round"
        opacity={0.5}
      />
      {/* asas */}
      <path d="M-44 -20 Q-78 -50 -92 -26 Q-72 -30 -62 -14 Z" fill={CREME} opacity={0.85} />
      <path d="M44 -20 Q78 -50 92 -26 Q72 -30 62 -14 Z" fill={CREME} opacity={0.85} />
      {/* corpo */}
      <path d="M-44 -14 Q-48 -62 0 -66 Q48 -62 44 -14 Z" fill={OURO} />
      <path d="M-44 -14 Q-48 -62 0 -66 L0 -14 Z" fill="#fff" opacity={0.14} />
      <path d="M-30 -48 Q0 -76 30 -48" fill="none" stroke="#8a6a2a" strokeWidth={3} />
      <circle cx={0} cy={-38} r={13} fill="#26135a" stroke="#8a6a2a" strokeWidth={2} />
      {/* silhuetas dentro */}
      <circle cx={-5} cy={-41} r={4} fill="#ecd0b2" />
      <circle cx={6} cy={-41} r={4} fill="#ecd0b2" />
      <path d="M-44 -14 H44" stroke="#8a6a2a" strokeWidth={3} />
      <polygon points="-8,-66 0,-80 8,-66" fill="#a63252" />
      {roda(-26)}
      {roda(26)}
    </g>
  );
}

/* ---------- árvore (pinheiro; base em y=0) ---------- */
export function Pinheiro({
  x,
  y,
  s = 1,
  cor = "#0e2a22",
}: {
  x: number;
  y: number;
  s?: number;
  cor?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={cor}>
      <rect x={-4} y={-12} width={8} height={14} />
      <polygon points="-32,-8 0,-74 32,-8" />
      <polygon points="-26,-40 0,-100 26,-40" />
      <polygon points="-19,-70 0,-122 19,-70" />
    </g>
  );
}

/* ---------- moldura comum ---------- */
export function Palco({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
