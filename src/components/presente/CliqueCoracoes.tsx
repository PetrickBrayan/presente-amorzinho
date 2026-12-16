import { useEffect } from "react";

const SIMBOLOS = ["♥", "♡", "✦"];

/** Cada toque/clique na tela solta um coração que sobe. */
export function CliqueCoracoes({ ativo }: { ativo: boolean }) {
  useEffect(() => {
    if (!ativo) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzido) return;

    const aoTocar = (e: PointerEvent) => {
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest("input, textarea")) return;
      if (document.querySelectorAll(".click-heart").length > 25) return;
      const s = document.createElement("span");
      s.className = "click-heart";
      s.textContent = SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)] ?? "♥";
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      s.style.setProperty("--dx", `${Math.random() * 60 - 30}px`);
      document.body.appendChild(s);
      window.setTimeout(() => s.remove(), 1100);
    };

    document.addEventListener("pointerdown", aoTocar);
    return () => document.removeEventListener("pointerdown", aoTocar);
  }, [ativo]);

  return null;
}
