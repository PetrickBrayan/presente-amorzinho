import { useState } from "react";

import { Button } from "@/components/ui/button";
import { TEXTO_VALE, VALES } from "@/lib/conteudo";
import { lerJSON, salvarJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { Avisar } from "./Avisar";
import { TituloSecao } from "./Secao";

export const VALES_KEY = "vales_resgatados";

export function Vales({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const [resgatados, setResgatados] = useState<string[]>(() => lerJSON<string[]>(VALES_KEY, []));

  const resgatar = (id: string) => {
    if (resgatados.includes(id)) return;
    const novo = [...resgatados, id];
    setResgatados(novo);
    salvarJSON(VALES_KEY, novo);
    onCoracoes?.(20);
  };

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow="Presentes que não vencem" titulo="Vales para você">
        Cada vale pode ser resgatado uma vez. Escolha com carinho.
      </TituloSecao>

      <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {VALES.map((v) => {
          const usado = resgatados.includes(v.id);
          return (
            <article
              key={v.id}
              className={cn(
                "paper relative overflow-hidden rounded-[2px] border-2 border-dashed border-bordo/40 p-6 text-center transition-opacity duration-500",
                usado && "opacity-90",
              )}
            >
              <p className="text-4xl">{v.emoji}</p>
              <h3 className="mt-3 font-display text-xl italic text-bordo-deep">{v.titulo}</h3>
              <p className="mt-2 text-base text-ink-soft">{v.descricao}</p>

              {usado ? (
                <div className="mt-5 flex flex-col items-center gap-3">
                  <span className="-rotate-6 rounded-sm border-2 border-bordo px-3 py-1 font-type text-sm font-bold tracking-[0.3em] text-bordo">
                    RESGATADO
                  </span>
                  <Avisar variant="vintage" texto={TEXTO_VALE(v.titulo)} rotulo="Avisar" />
                </div>
              ) : (
                <Button variant="bordo" size="pill" className="mt-5" onClick={() => resgatar(v.id)}>
                  ♡ Resgatar
                </Button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
