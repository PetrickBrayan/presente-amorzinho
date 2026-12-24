import { forwardRef } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";

type Props = { onAbrirCarta: () => void; onRever: () => void };

export const Final = forwardRef<HTMLElement, Props>(function Final({ onAbrirCarta, onRever }, ref) {
  const { t } = useConteudo();
  return (
    <section ref={ref} className="reveal relative px-6 py-32 text-center">
      <span className="mx-auto block font-display text-6xl text-bordo drop-shadow-[0_0_25px_var(--bordo)]">
        ♥
      </span>
      <h2 className="mt-6 font-display text-6xl italic leading-none text-cream sm:text-8xl">
        {t("final.titulo")}{" "}
        <span className="font-script not-italic text-gold">{t("final.destaque")}</span>
      </h2>
      <p className="mt-8 font-display text-2xl italic text-cream">{t("final.decidido")}</p>
      <p className="mx-auto mt-4 max-w-md text-xl leading-relaxed text-muted-foreground">
        {t("final.texto")}
      </p>
      <p className="mt-4 text-xl text-cream/85">{t("final.obrigado")}</p>

      <div className="mx-auto my-12 h-px w-24 bg-gold/40" />

      <p className="font-display text-xl italic text-cream/80">{t("final.ultima")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Button variant="gold" size="pill" onClick={onAbrirCarta}>
          ♡ Abrir minha cartinha
        </Button>
        <Button variant="vintage" size="pill" onClick={onRever}>
          Voltar e rever
        </Button>
      </div>
    </section>
  );
});
