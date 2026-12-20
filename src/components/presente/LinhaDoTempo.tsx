import { useState } from "react";

import { useConteudo } from "@/lib/conteudoStore";
import { cn } from "@/lib/utils";

import { TituloSecao } from "./Secao";

export function LinhaDoTempo() {
  const { c } = useConteudo();
  const MARCOS = c.marcos;
  const [aberto, setAberto] = useState<number | null>(0);

  return (
    <section className="relative px-6 py-24">
      <TituloSecao eyebrow="Nossa história até aqui" titulo="Linha do tempo">
        Toque em cada momento para abrir.
      </TituloSecao>

      <ol className="relative mx-auto mt-14 max-w-2xl border-l border-gold/30 pl-8">
        {MARCOS.map((m, i) => {
          const ativo = aberto === i;
          return (
            <li key={m.id} className="relative pb-10 last:pb-0">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -left-[2.45rem] top-1.5 grid h-4 w-4 place-items-center rounded-full border border-gold/60 bg-bosque-deep text-[0.5rem] transition-all duration-500",
                  ativo && "scale-125 border-gold bg-bordo text-cream shadow-glow",
                )}
              >
                {ativo ? "♥" : ""}
              </span>
              <button
                type="button"
                onClick={() => setAberto(ativo ? null : i)}
                aria-expanded={ativo}
                className="group w-full text-left"
              >
                <span className="font-type text-xs uppercase tracking-[0.3em] text-gold">
                  {m.data}
                </span>
                <span className="mt-1 block font-display text-2xl italic text-cream transition-colors group-hover:text-gold">
                  {m.titulo}
                </span>
              </button>
              <div
                className={cn(
                  "grid transition-all duration-500",
                  ativo ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <p className="overflow-hidden text-lg leading-relaxed text-cream/80">{m.texto}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
