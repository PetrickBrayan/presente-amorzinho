import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { proximoIndice } from "@/lib/jogo";

import { TituloSecao } from "./Secao";

export function Motivos({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c } = useConteudo();
  const MOTIVOS = c.motivos.map((m) => m.texto);
  const [vistos, setVistos] = useState<number[]>([]);
  const [atual, setAtual] = useState<number | null>(null);

  const sortear = () => {
    const i = proximoIndice(MOTIVOS.length, vistos);
    setAtual(i);
    setVistos((v) => (v.includes(i) ? v : [...v, i]));
    onCoracoes?.(12);
  };

  const completo = vistos.length === MOTIVOS.length;

  return (
    <section className="relative px-6 py-24">
      <TituloSecao eyebrow="Só alguns deles" titulo="Motivos pelos quais eu te amo">
        Eu tenho mais do que cabe aqui, mas vamos começar por estes.
      </TituloSecao>

      <div className="mx-auto mt-12 flex max-w-xl flex-col items-center">
        <div className="paper grid min-h-52 w-full place-items-center rounded-[2px] px-8 py-10 text-center">
          {atual === null ? (
            <p className="font-display text-xl italic text-ink-soft">
              Toque no botão para descobrir o primeiro motivo ♡
            </p>
          ) : (
            <p
              key={`${atual}-${vistos.length}`}
              className="reveal font-display text-2xl italic leading-relaxed text-bordo-deep sm:text-3xl"
              aria-live="polite"
            >
              {MOTIVOS[atual]}
            </p>
          )}
        </div>

        <Button variant="gold" size="pill" className="mt-8" onClick={sortear}>
          ♡ {atual === null ? "Descobrir um motivo" : "Mais um motivo"}
        </Button>

        <p className="mt-5 font-type text-xs tracking-[0.3em] text-cream/60">
          {vistos.length} DE {MOTIVOS.length} DESCOBERTOS
        </p>
        {completo && (
          <p className="mt-4 text-center font-display text-lg italic text-gold">
            Você descobriu todos! E o melhor: sempre aparece um novo.
          </p>
        )}
      </div>
    </section>
  );
}
