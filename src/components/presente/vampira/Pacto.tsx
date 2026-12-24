import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const RAIO = 56;
const CIRC = 2 * Math.PI * RAIO;

/**
 * Selo de cera: segure para "selar o pacto". O anel de sangue enche enquanto a pessoa segura;
 * se soltar antes do fim, esvazia. Funciona com mouse, toque e teclado (Espaço/Enter).
 */
export function Pacto({
  selado,
  onSelar,
  duracao = 1800,
}: {
  selado: boolean;
  onSelar: () => void;
  duracao?: number;
}) {
  const [progresso, setProgresso] = useState(selado ? 1 : 0);
  const [respingos, setRespingos] = useState(0);
  const iv = useRef<number>(undefined);
  const inicio = useRef(0);
  const segurando = useRef(false);

  useEffect(() => () => window.clearInterval(iv.current), []);
  useEffect(() => {
    if (selado) setProgresso(1);
  }, [selado]);

  const parar = () => {
    segurando.current = false;
    window.clearInterval(iv.current);
    if (!selado) {
      // esvazia rápido
      iv.current = window.setInterval(() => {
        setProgresso((p) => {
          if (p <= 0.04) {
            window.clearInterval(iv.current);
            return 0;
          }
          return p - 0.08;
        });
      }, 30);
    }
  };

  const comecar = () => {
    if (selado || segurando.current) return;
    segurando.current = true;
    window.clearInterval(iv.current);
    inicio.current = Date.now() - progresso * duracao;
    iv.current = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - inicio.current) / duracao);
      setProgresso(p);
      if (p >= 1) {
        window.clearInterval(iv.current);
        segurando.current = false;
        setRespingos((r) => r + 1);
        onSelar();
      }
    }, 30);
  };

  const aoTecla = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      comecar();
    }
  };

  return (
    <div className="relative mx-auto h-44 w-44 select-none">
      <svg
        viewBox="0 0 128 128"
        className="absolute inset-0 h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle cx="64" cy="64" r={RAIO} fill="none" stroke="rgba(176,16,47,0.2)" strokeWidth="6" />
        <circle
          cx="64"
          cy="64"
          r={RAIO}
          fill="none"
          stroke="#c4143a"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - progresso)}
          style={{ filter: "drop-shadow(0 0 6px rgba(196,20,58,0.8))" }}
        />
      </svg>
      <button
        type="button"
        role="progressbar"
        aria-label={selado ? "Pacto selado" : "Segure para selar o pacto"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progresso * 100)}
        onPointerDown={comecar}
        onPointerUp={parar}
        onPointerLeave={parar}
        onPointerCancel={parar}
        onKeyDown={aoTecla}
        onKeyUp={(e) => (e.key === " " || e.key === "Enter") && parar()}
        onContextMenu={(e) => e.preventDefault()}
        className={`selo-sangue absolute inset-[16px] grid touch-none place-items-center rounded-full text-center ${
          selado ? "selo-fechado" : ""
        }`}
      >
        <span className="font-script text-3xl leading-none text-[#f3ead7]">
          {selado ? "∞" : progresso > 0 ? "♥" : "selar"}
        </span>
      </button>
      {respingos > 0 && (
        <span key={respingos} className="pointer-events-none absolute inset-0" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <i
              key={i}
              className="respingo"
              style={
                {
                  "--a": `${(i / 14) * 360}deg`,
                  "--d": `${60 + (i % 4) * 14}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </span>
      )}
    </div>
  );
}
