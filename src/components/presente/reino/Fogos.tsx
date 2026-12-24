import { useCallback, useEffect, useRef, type PointerEvent } from "react";

import { reduzMovimento } from "@/lib/movimento";

const CORES = ["#ffd77a", "#f3ead7", "#ff8fa8", "#ff5f7e", "#b79bff", "#7fd6ff"];
const MAX_FAGULHAS = 220;

/**
 * Camada que solta fogos de artifício: um foguete sobe até o ponto e explode.
 * Toque/clique em qualquer ponto lança um; `automaticos` solta alguns sozinhos.
 */
export function Fogos({
  automaticos = 0,
  onLancar,
}: {
  automaticos?: number;
  onLancar?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const lancar = useCallback((x: number, y: number) => {
    const box = ref.current;
    if (!box || reduzMovimento()) return;
    if (box.childElementCount > MAX_FAGULHAS) return;
    const altura = box.clientHeight || 500;
    const cor = CORES[Math.floor(Math.random() * CORES.length)]!;

    const foguete = document.createElement("span");
    foguete.className = "foguete";
    foguete.style.left = `${x}px`;
    foguete.style.top = `${altura}px`;
    foguete.style.setProperty("--subida", `${-(altura - y)}px`);
    foguete.style.background = cor;
    box.appendChild(foguete);

    window.setTimeout(() => {
      foguete.remove();
      const total = 26;
      for (let i = 0; i < total; i++) {
        const f = document.createElement("span");
        f.className = "fogo";
        const ang = (i / total) * Math.PI * 2;
        const forca = 40 + Math.random() * 50;
        f.style.left = `${x}px`;
        f.style.top = `${y}px`;
        f.style.background = i % 5 === 0 ? "#f3ead7" : cor;
        f.style.setProperty("--dx", `${Math.cos(ang) * forca}px`);
        f.style.setProperty("--dy", `${Math.sin(ang) * forca}px`);
        box.appendChild(f);
        window.setTimeout(() => f.remove(), 1800);
      }
    }, 520);
  }, []);

  useEffect(() => {
    if (!automaticos) return;
    const timers: number[] = [];
    for (let i = 0; i < automaticos; i++) {
      timers.push(
        window.setTimeout(
          () => {
            const box = ref.current;
            if (!box) return;
            lancar(
              box.clientWidth * (0.2 + Math.random() * 0.6),
              box.clientHeight * (0.12 + Math.random() * 0.3),
            );
          },
          600 + i * 700,
        ),
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [automaticos, lancar]);

  const aoTocar = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    lancar(e.clientX - r.left, e.clientY - r.top);
    onLancar?.();
  };

  return (
    <div
      ref={ref}
      onPointerDown={aoTocar}
      role="button"
      tabIndex={0}
      aria-label="Acender os fogos de artifício"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const box = ref.current;
          if (!box) return;
          lancar(box.clientWidth * Math.random(), box.clientHeight * (0.15 + Math.random() * 0.3));
          onLancar?.();
        }
      }}
      className="absolute inset-0 z-10 cursor-pointer overflow-hidden touch-manipulation"
    />
  );
}
