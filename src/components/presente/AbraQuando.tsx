import { useState } from "react";

import { useConteudo } from "@/lib/conteudoStore";
import { cn } from "@/lib/utils";

import { TituloSecao } from "./Secao";

export function AbraQuando({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c } = useConteudo();
  const ENVELOPES = c.envelopes;
  const [aberto, setAberto] = useState<number | null>(null);
  const [lidas, setLidas] = useState<number[]>([]);

  const alternar = (i: number) => {
    if (aberto === i) {
      setAberto(null);
      return;
    }
    setAberto(i);
    setLidas((l) => (l.includes(i) ? l : [...l, i]));
    onCoracoes?.(10);
  };

  const env = aberto === null ? null : ENVELOPES[aberto];

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow="Para guardar para depois" titulo="Abra quando...">
        Cartinhas para os momentos em que você mais precisar.
      </TituloSecao>

      <div className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-2">
        {ENVELOPES.map((e, i) => {
          const ativo = aberto === i;
          const lida = lidas.includes(i);
          return (
            <button
              key={e.id}
              type="button"
              onClick={() => alternar(i)}
              aria-expanded={ativo}
              className={cn(
                "group relative rounded-sm border border-gold/20 bg-card p-6 text-left backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-gold/60",
                ativo && "border-gold bg-bordo/30 shadow-glow",
              )}
            >
              <span className="text-4xl transition-transform duration-500 group-hover:scale-110">
                {ativo ? "📖" : e.emoji}
              </span>
              <span className="mt-4 block font-display text-xl italic text-cream">{e.quando}</span>
              <span className="mt-2 block font-type text-[0.6rem] uppercase tracking-[0.3em] text-gold">
                {ativo ? "aberta" : lida ? "já lida ✓" : "toque para abrir"}
              </span>
            </button>
          );
        })}
      </div>

      {env && (
        <article
          key={aberto}
          className="paper reveal mx-auto mt-10 max-w-2xl rounded-[2px] px-7 py-12 sm:px-12"
          aria-live="polite"
        >
          <p className="font-type text-[0.65rem] uppercase tracking-[0.35em] text-ink-soft">
            {env.quando}
          </p>
          <h3 className="mt-4 font-script text-5xl text-bordo">{env.titulo}</h3>
          <p className="mt-5 text-lg leading-relaxed text-ink sm:text-xl">{env.carta}</p>
          <p className="mt-8 text-right font-script text-3xl text-bordo">seu amorzinho ♡</p>
        </article>
      )}
    </section>
  );
}
