import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";

export function Segredo({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  const SEGREDO = useConteudo().c.segredo;
  const botao = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aberto) return;
    botao.current?.focus();
    const aoTecla = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    window.addEventListener("keydown", aoTecla);
    return () => window.removeEventListener("keydown", aoTecla);
  }, [aberto, onFechar]);

  if (!aberto) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="segredo-titulo"
      className="fixed inset-0 z-[85] grid place-items-center bg-bosque-deep/85 px-5 backdrop-blur-sm"
      onClick={onFechar}
    >
      <article
        className="paper reveal w-full max-w-lg rounded-[2px] px-8 py-12 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-4xl">💿</p>
        <h2 id="segredo-titulo" className="mt-3 font-script text-5xl text-bordo">
          {SEGREDO.titulo}
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-ink sm:text-xl">{SEGREDO.texto}</p>
        <p className="mt-6 font-display italic text-ink-soft">{SEGREDO.assinatura}</p>
        <Button ref={botao} variant="bordo" size="pill" className="mt-8" onClick={onFechar}>
          ♡ Guardar o segredo
        </Button>
      </article>
    </div>
  );
}
