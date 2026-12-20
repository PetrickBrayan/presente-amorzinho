import { useState, type MouseEvent, type ReactNode } from "react";

import { useConteudo } from "@/lib/conteudoStore";
import { formatarDataBR } from "@/lib/modelo";
import { limitar, pontosDaRota } from "@/lib/novas";
import { lerJSON, salvarJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { TituloSecao } from "./Secao";

export const MAPA_KEY = "mapa_visitados";

const ONDAS = [
  [30, 40],
  [120, 22],
  [260, 34],
  [350, 60],
  [20, 210],
  [372, 220],
  [28, 300],
  [380, 360],
  [40, 470],
  [150, 480],
  [270, 478],
  [360, 460],
  [90, 20],
  [200, 14],
  [330, 24],
];

/** Mapa do tesouro desenhado em SVG; `children` são os marcadores posicionados em %. */
export function MapaArte({
  children,
  onClickMapa,
  className,
}: {
  children?: ReactNode;
  onClickMapa?: (x: number, y: number) => void;
  className?: string;
}) {
  const clicar = (e: MouseEvent<HTMLDivElement>) => {
    if (!onClickMapa) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    onClickMapa(
      Math.round(limitar(((e.clientX - r.left) / r.width) * 100)),
      Math.round(limitar(((e.clientY - r.top) / r.height) * 100)),
    );
  };

  return (
    <div
      onClick={clicar}
      className={cn(
        "relative aspect-[4/5] w-full overflow-hidden rounded-md border-2 border-[#5a3a14] shadow-polaroid",
        onClickMapa && "cursor-crosshair",
        className,
      )}
      style={{
        background: "radial-gradient(ellipse at 40% 35%, #f0e0b0, #d9bd84 60%, #b8924f)",
        boxShadow: "inset 0 0 70px rgba(90, 50, 10, 0.55), 0 18px 40px rgba(0,0,0,0.4)",
      }}
    >
      <svg
        viewBox="0 0 400 500"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {ONDAS.map(([x, y], i) => (
          <path
            key={i}
            d={`M${x} ${y} q6 -6 12 0 t12 0`}
            fill="none"
            stroke="#7a5a2a"
            strokeWidth={1.4}
            opacity={0.4}
          />
        ))}
        <path
          d="M52 130 C70 70 150 52 205 80 S320 66 352 132 S372 262 336 322 S298 424 222 446 S86 436 58 360 S34 190 52 130Z"
          fill="#e6cf97"
          stroke="#7a5a2a"
          strokeWidth={2.2}
        />
        <path
          d="M70 140 C88 92 150 76 202 98 S308 88 334 140 S350 252 320 308 S286 404 220 424 S102 414 78 348 S56 196 70 140Z"
          fill="none"
          stroke="#7a5a2a"
          strokeWidth={0.8}
          strokeDasharray="3 5"
          opacity={0.5}
        />
        {/* montanhas e árvores */}
        {[
          [120, 170],
          [140, 182],
          [265, 150],
          [285, 164],
          [250, 330],
        ].map(([x, y], i) => (
          <path
            key={`m${i}`}
            d={`M${x! - 11} ${y} l11 -20 l11 20 z`}
            fill="#b8924f"
            stroke="#7a5a2a"
            strokeWidth={1.2}
          />
        ))}
        {[
          [110, 300],
          [124, 312],
          [300, 260],
          [312, 276],
          [180, 400],
        ].map(([x, y], i) => (
          <g key={`t${i}`}>
            <circle cx={x} cy={y! - 8} r={7} fill="#8aa05a" stroke="#5a6a3a" strokeWidth={1} />
            <line x1={x} y1={y! - 1} x2={x} y2={y! + 6} stroke="#5a3a14" strokeWidth={2} />
          </g>
        ))}
        {/* navio */}
        <g transform="translate(52 462)" fill="none" stroke="#5a3a14" strokeWidth={1.6}>
          <path d="M0 0 h26 l-5 9 h-16 z" fill="#c9a864" />
          <line x1={13} y1={0} x2={13} y2={-22} />
          <path d="M13 -22 l12 10 h-12 z" fill="#f3ead7" />
        </g>
        {/* rosa dos ventos */}
        <g transform="translate(336 428)">
          <circle r={32} fill="none" stroke="#5a3a14" strokeWidth={1.4} />
          <circle r={26} fill="none" stroke="#5a3a14" strokeWidth={0.6} />
          <polygon points="0,-30 5,-5 0,0 -5,-5" fill="#8a2a2a" />
          <polygon points="0,30 5,5 0,0 -5,5" fill="#5a3a14" />
          <polygon points="-30,0 -5,-5 0,0 -5,5" fill="#5a3a14" />
          <polygon points="30,0 5,-5 0,0 5,5" fill="#5a3a14" />
          <text
            y={-36}
            textAnchor="middle"
            fontSize={13}
            fill="#5a3a14"
            fontFamily="serif"
            fontWeight="bold"
          >
            N
          </text>
        </g>
        <rect x={8} y={8} width={384} height={484} fill="none" stroke="#5a3a14" strokeWidth={2} />
        <rect
          x={14}
          y={14}
          width={372}
          height={472}
          fill="none"
          stroke="#5a3a14"
          strokeWidth={0.7}
        />
      </svg>
      {children}
    </div>
  );
}

export function Mapa({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c, t } = useConteudo();
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [visitados, setVisitados] = useState<string[]>(() => lerJSON<string[]>(MAPA_KEY, []));

  if (c.lugares.length === 0) return null;

  const abrir = (id: string) => {
    if (selecionado === id) {
      setSelecionado(null);
      return;
    }
    setSelecionado(id);
    if (!visitados.includes(id)) {
      const novos = [...visitados, id];
      setVisitados(novos);
      salvarJSON(MAPA_KEY, novos);
      onCoracoes?.(12);
    }
  };

  const lugar = c.lugares.find((l) => l.id === selecionado);
  const rota = pontosDaRota(c.lugares);

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow={t("mapa.eyebrow")} titulo={t("mapa.titulo")}>
        {t("mapa.sub")}
      </TituloSecao>

      <div className="mx-auto mt-12 max-w-md">
        <MapaArte>
          {rota.length > 1 && (
            <svg
              viewBox="0 0 400 500"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <polyline
                points={rota.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke="#8a2a2a"
                strokeWidth={2.2}
                strokeDasharray="2 7"
                strokeLinecap="round"
                opacity={0.8}
              />
            </svg>
          )}
          {c.lugares.map((l, i) => {
            const visitado = visitados.includes(l.id);
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => abrir(l.id)}
                aria-label={`${l.nome}`}
                aria-pressed={selecionado === l.id}
                className="absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
                style={{ left: `${limitar(l.x)}%`, top: `${limitar(l.y)}%` }}
              >
                <span
                  className={cn(
                    "pino grid h-9 w-9 place-items-center rounded-full border-2 text-lg shadow-lg transition-transform duration-300",
                    visitado ? "border-[#8a6a2a] bg-[#ffe08a]" : "border-[#8a2a2a] bg-[#f3ead7]",
                    selecionado === l.id && "scale-125",
                  )}
                  style={{ animationDelay: `${i * 0.25}s` }}
                >
                  {l.emoji || "📍"}
                </span>
              </button>
            );
          })}
        </MapaArte>

        <p className="mt-4 text-center font-type text-xs tracking-[0.3em] text-cream/60">
          {visitados.filter((v) => c.lugares.some((l) => l.id === v)).length} DE {c.lugares.length}{" "}
          LUGARES DESCOBERTOS
        </p>

        {lugar && (
          <article
            key={lugar.id}
            className="paper reveal mt-6 rounded-[2px] px-7 py-8"
            aria-live="polite"
          >
            <p className="font-type text-[0.65rem] uppercase tracking-[0.3em] text-ink-soft">
              {lugar.emoji} {lugar.data ? formatarDataBR(lugar.data) : "Um lugar nosso"}
            </p>
            <h3 className="mt-2 font-script text-4xl text-bordo">{lugar.nome}</h3>
            <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-ink">
              {lugar.historia}
            </p>
          </article>
        )}
      </div>
    </section>
  );
}
