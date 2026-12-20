import { forwardRef } from "react";

import rose from "@/assets/rose.png";
import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";

type Props = { onVoltar: () => void; onCompromisso: () => void };

export const Carta = forwardRef<HTMLElement, Props>(function Carta(
  { onVoltar, onCompromisso },
  ref,
) {
  const { c, t } = useConteudo();
  return (
    <section ref={ref} className="reveal relative px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">{t("carta.eyebrow")}</p>
        <h2 className="mt-5 font-display text-4xl italic text-cream sm:text-5xl">
          {t("carta.titulo")}
        </h2>
      </div>

      <article className="paper mx-auto mt-12 max-w-2xl rotate-[0.4deg] rounded-[2px] px-7 py-14 sm:px-14">
        <img
          src={rose}
          alt=""
          aria-hidden="true"
          loading="lazy"
          width={768}
          height={1152}
          className="pointer-events-none absolute -right-10 -top-14 w-32 rotate-[18deg] drop-shadow-xl sm:-right-16 sm:w-44"
        />
        <p className="font-type text-[0.65rem] uppercase tracking-[0.4em] text-ink-soft">
          {t("carta.pequeno")}
        </p>
        <p className="mt-6 font-script text-5xl text-bordo">{t("carta.saudacao")}</p>
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink sm:text-xl">
          {c.carta.map((p) =>
            p.destaque ? (
              <p key={p.id} className="font-display text-xl italic text-bordo-deep sm:text-2xl">
                {p.texto}
              </p>
            ) : (
              <p key={p.id}>{p.texto}</p>
            ),
          )}
        </div>
        <div className="mt-10 text-right">
          <p className="font-display italic text-ink-soft">{t("carta.despedida")}</p>
          <p className="font-script text-4xl text-bordo">{t("carta.assinatura")}</p>
        </div>
        <p className="mt-10 border-t border-ink/15 pt-6 text-center font-type text-xs tracking-wider text-ink-soft">
          {t("carta.rodape")}
        </p>
      </article>

      <div className="mx-auto mt-20 max-w-xl text-center">
        <span className="font-display text-3xl text-bordo">♡</span>
        <h3 className="mt-3 font-display text-3xl italic text-cream">{t("carta.maisTitulo")}</h3>
        <p className="mt-5 text-xl text-cream/85">{t("carta.mais1")}</p>
        <p className="mt-3 font-display text-xl italic text-cream">{t("carta.mais2")}</p>
        <p className="mt-3 text-lg text-muted-foreground">{t("carta.mais3")}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Button variant="gold" size="pill" onClick={onCompromisso}>
            ♡ Ler nosso compromisso
          </Button>
          <Button variant="vintage" size="pill" onClick={onVoltar}>
            ♡ Voltar para nós dois
          </Button>
        </div>
      </div>
    </section>
  );
});
