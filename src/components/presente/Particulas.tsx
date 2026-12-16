import { useCallback, useEffect, useRef } from "react";

const CORES = ["text-gold", "text-cream", "text-bordo", "text-gold", "text-cream"];
const SIMBOLOS = ["♥", "♡", "✦", "✧", "·"];
const MAX_PARTICULAS = 90;

/** Corações e brilhos subindo. `burst` muda → solta uma leva extra. */
export function Particulas({ ativo, burst }: { ativo: boolean; burst: number }) {
  const ref = useRef<HTMLDivElement>(null);

  const criar = useCallback((extra = false) => {
    const box = ref.current;
    if (!box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (box.childElementCount >= MAX_PARTICULAS) return;
    const s = document.createElement("span");
    s.className = `particle ${CORES[Math.floor(Math.random() * CORES.length)]}`;
    s.textContent = SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)] ?? "♥";
    s.style.left = `${Math.random() * 100}%`;
    s.style.fontSize = `${Math.random() * 10 + (extra ? 14 : 9)}px`;
    s.style.animationDuration = `${Math.random() * 6 + 8}s`;
    s.style.setProperty("--x", `${Math.random() * 180 - 90}px`);
    s.style.setProperty("--r", `${Math.random() * 90 - 45}deg`);
    box.appendChild(s);
    window.setTimeout(() => s.remove(), 15000);
  }, []);

  useEffect(() => {
    if (!ativo) return;
    const timers: number[] = [];
    for (let i = 0; i < 18; i++) timers.push(window.setTimeout(() => criar(), i * 160));
    const iv = window.setInterval(
      () => !document.hidden && criar(),
      window.innerWidth <= 600 ? 900 : 620,
    );
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(iv);
    };
  }, [ativo, criar]);

  useEffect(() => {
    if (!burst) return;
    const timers: number[] = [];
    for (let i = 0; i < 35; i++) timers.push(window.setTimeout(() => criar(true), i * 45));
    return () => timers.forEach(clearTimeout);
  }, [burst, criar]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
