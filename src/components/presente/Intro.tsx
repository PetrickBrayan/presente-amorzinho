import { useState } from "react";

import stillLife from "@/assets/still-life.jpg";
import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { cn } from "@/lib/utils";

export function Intro({ onLigar }: { onLigar: () => void }) {
  const { t } = useConteudo();
  const [saindo, setSaindo] = useState(false);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[65] grid place-items-center overflow-hidden px-6 transition-all duration-1000",
        saindo && "pointer-events-none opacity-0",
      )}
    >
      <img
        src={stillLife}
        alt=""
        width={1600}
        height={1024}
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-[3px]"
      />
      <div className="absolute inset-0 bg-gradient-fade-bottom" />
      <span className="orbit-ring h-[min(80vw,600px)] w-[min(80vw,600px)]" />

      <div className="reveal relative z-10 max-w-md text-center">
        <div className="vinyl vinyl-spin mx-auto mb-8 h-24 w-24" data-playing="true">
          <div className="vinyl-label">
            <span className="font-display text-xs text-cream">♡</span>
          </div>
        </div>
        <p className="eyebrow">{t("intro.eyebrow")}</p>
        <h1 className="mt-4 font-display text-5xl italic leading-tight text-cream sm:text-6xl">
          {t("intro.titulo")}
        </h1>
        <p className="mx-auto mt-5 max-w-sm text-xl leading-relaxed text-muted-foreground">
          {t("intro.texto")}
        </p>
        <Button
          variant="gold"
          size="pill"
          className="mt-9"
          onClick={() => {
            setSaindo(true);
            onLigar();
          }}
        >
          {t("intro.botao")}
        </Button>
      </div>
    </div>
  );
}
