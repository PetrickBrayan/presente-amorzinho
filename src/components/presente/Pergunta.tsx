import { useState, type CSSProperties, type PointerEvent } from "react";

import dusk from "@/assets/dusk-palms.jpg";
import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { cn } from "@/lib/utils";

export function Pergunta({ respondeu, onSim }: { respondeu: boolean; onSim: () => void }) {
  const { c, t } = useConteudo();
  const MENSAGENS_NAO = c.mensagensNao.map((m) => m.texto);
  const [tentativas, setTentativas] = useState(0);
  const [pos, setPos] = useState<CSSProperties | null>(null);

  const fugir = () => {
    const m = 18;
    const w = 140;
    const h = 52;
    const x = Math.floor(Math.random() * Math.max(1, window.innerWidth - w - m * 2)) + m;
    const y = Math.floor(Math.random() * Math.max(1, window.innerHeight - h - m * 2)) + m;
    setPos({ left: x, top: y, transform: `rotate(${Math.random() * 12 - 6}deg)` });
    setTentativas((t) => t + 1);
  };

  // No mouse o botão foge ao passar por cima; no toque, só no clique (evita contar 2x).
  const aoPassar = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse") fugir();
  };

  const mensagem = tentativas
    ? MENSAGENS_NAO[Math.min(tentativas - 1, MENSAGENS_NAO.length - 1)]
    : "";
  const escondido = tentativas > MENSAGENS_NAO.length;

  return (
    <section className="relative overflow-hidden px-6 py-36">
      <img
        src={dusk}
        alt="Palmeiras ao entardecer sob um céu azul petróleo"
        loading="lazy"
        width={1600}
        height={1024}
        className="absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-bosque-deep via-bosque-deep/40 to-bosque-deep" />

      <div className="relative mx-auto max-w-3xl text-center">
        <p className="eyebrow">{t("pergunta.eyebrow")}</p>
        <h2 className="mt-8 font-display text-4xl italic leading-tight text-cream sm:text-6xl">
          {t("pergunta.antes")}{" "}
          <span className="font-script not-italic text-gold">{t("pergunta.destaque")}</span>{" "}
          {t("pergunta.depois")}
        </h2>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          <Button
            variant="bordo"
            size="pill"
            className="h-14 px-10 text-xs"
            disabled={respondeu}
            onClick={onSim}
          >
            {t("pergunta.sim")}
          </Button>
          {!respondeu && !escondido && (
            <>
              {/* Mantém o espaço do botão para o "Sim" não pular quando o "Não" começa a fugir */}
              {pos && <span aria-hidden="true" className="inline-block h-12 w-28" />}
              <Button
                variant="vintage"
                size="pill"
                onPointerEnter={aoPassar}
                onClick={fugir}
                style={pos ?? undefined}
                className={cn(pos && "fixed z-[72] transition-all duration-300")}
              >
                Não
              </Button>
            </>
          )}
        </div>

        <p
          className={cn(
            "mt-8 min-h-8 font-display text-xl italic text-cream/80 transition-opacity",
            mensagem ? "opacity-100" : "opacity-0",
          )}
          aria-live="polite"
        >
          {mensagem}
        </p>
      </div>
    </section>
  );
}
