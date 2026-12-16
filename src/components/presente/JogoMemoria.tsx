import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { criarBaralho, venceu } from "@/lib/jogo";
import { cn } from "@/lib/utils";

import { TituloSecao } from "./Secao";

export function JogoMemoria({ onVitoria }: { onVitoria?: () => void }) {
  const [cartas, setCartas] = useState(() => criarBaralho());
  const [jogadas, setJogadas] = useState(0);
  const avisou = useRef(false);

  const ganhou = venceu(cartas);

  // Resolve um par virado: mantém se for igual, desvira se for diferente.
  useEffect(() => {
    const viradas = cartas.filter((c) => c.virada && !c.achada);
    if (viradas.length !== 2) return;
    const [a, b] = viradas as [(typeof cartas)[number], (typeof cartas)[number]];
    const igual = a.simbolo === b.simbolo;
    const t = window.setTimeout(
      () => {
        setCartas((cs) =>
          cs.map((c) =>
            c.id === a.id || c.id === b.id
              ? igual
                ? { ...c, achada: true }
                : { ...c, virada: false }
              : c,
          ),
        );
      },
      igual ? 350 : 900,
    );
    return () => window.clearTimeout(t);
  }, [cartas]);

  useEffect(() => {
    if (ganhou && !avisou.current) {
      avisou.current = true;
      onVitoria?.();
    }
  }, [ganhou, onVitoria]);

  const virar = (id: number) => {
    const emJogo = cartas.filter((c) => c.virada && !c.achada).length;
    const alvo = cartas.find((c) => c.id === id);
    if (!alvo || alvo.virada || alvo.achada || emJogo >= 2) return;
    if (emJogo === 1) setJogadas((j) => j + 1);
    setCartas((cs) => cs.map((c) => (c.id === id ? { ...c, virada: true } : c)));
  };

  const reiniciar = () => {
    avisou.current = false;
    setCartas(criarBaralho());
    setJogadas(0);
  };

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow="Um joguinho para a gente" titulo="Jogo da memória">
        Encontre os pares das nossas coisas favoritas.
      </TituloSecao>

      <div className="mx-auto mt-10 grid max-w-md grid-cols-4 gap-3">
        {cartas.map((c) => {
          const aberta = c.virada || c.achada;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => virar(c.id)}
              disabled={ganhou}
              aria-label={aberta ? `Carta ${c.simbolo}` : "Carta virada para baixo"}
              className={cn(
                "aspect-square rounded-sm border text-3xl transition-all duration-300 sm:text-4xl",
                aberta
                  ? "paper border-bordo/40 [transform:rotateY(0)]"
                  : "border-gold/30 bg-card text-gold/70 hover:border-gold hover:bg-bordo/20",
                c.achada && "scale-95 opacity-80",
              )}
            >
              {aberta ? c.simbolo : "♡"}
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-center font-type text-xs tracking-[0.3em] text-cream/60">
        JOGADAS: {jogadas}
      </p>

      {ganhou && (
        <div className="reveal mx-auto mt-8 max-w-md text-center">
          <p className="font-display text-2xl italic text-cream">
            Você achou todos em{" "}
            <span className="font-script text-4xl not-italic text-gold">{jogadas}</span> jogadas!
          </p>
          <p className="mt-2 text-lg text-muted-foreground">
            Eu sabia que você ia ganhar. Você tem um talento para encontrar o que é importante.
          </p>
        </div>
      )}

      <div className="mt-8 text-center">
        <Button variant="vintage" size="pill" onClick={reiniciar}>
          {ganhou ? "Jogar de novo" : "Reiniciar"}
        </Button>
      </div>
    </section>
  );
}
