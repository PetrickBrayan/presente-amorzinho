import { forwardRef } from "react";

import stillLife from "@/assets/still-life.jpg";
import { useConteudo } from "@/lib/conteudoStore";
import { urlDoSite } from "@/lib/modelo";

export const Abertura = forwardRef<HTMLElement>(function Abertura(_, ref) {
  const { c, t } = useConteudo();
  return (
    <>
      <section
        ref={ref}
        className="relative flex min-h-screen items-end overflow-hidden px-6 pb-24 pt-32"
      >
        <img
          src={stillLife}
          alt="Rosas bordô, um disco de vinil e uma carta sobre veludo verde"
          width={1600}
          height={1024}
          className="flicker absolute inset-0 h-full w-full object-cover object-[35%_center] opacity-95 md:object-[70%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-bosque-deep/30 to-bosque-deep" />
        <div className="absolute inset-0 bg-gradient-to-r from-bosque-deep/70 via-transparent to-transparent" />
        <div className="reveal relative mx-auto w-full max-w-5xl">
          <p className="eyebrow">{t("abertura.eyebrow")}</p>
          <h1 className="mt-6 font-display text-5xl italic leading-[0.95] text-cream sm:text-7xl">
            {t("abertura.linha1")}
          </h1>
          <p className="-mt-2 font-script text-7xl leading-tight text-gold sm:text-9xl">
            {t("abertura.linha2")}
          </p>
          <p className="mt-8 max-w-lg border-l border-bordo pl-5 font-display text-xl italic text-cream/80">
            {t("abertura.frase")}
          </p>
        </div>
      </section>

      <section className="relative px-6 py-24">
        <div className="mx-auto grid max-w-5xl items-center gap-16 md:grid-cols-[0.9fr_1.1fr]">
          <figure className="polaroid reveal mx-auto w-full max-w-[340px] -rotate-3 transition-transform duration-700 hover:rotate-0">
            <img
              src={urlDoSite(c.config.fotoPrincipal)}
              alt="Nossa foto"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover sepia-[0.15] saturate-[0.9]"
            />
            <figcaption className="mt-4 text-center font-script text-2xl text-ink">
              {t("abertura.legenda")}
            </figcaption>
          </figure>

          <div className="space-y-5 text-xl leading-relaxed text-cream/85">
            {c.abertura.map((p) =>
              p.destaque ? (
                <p key={p.id} className="font-display text-2xl italic text-cream">
                  {p.texto}
                </p>
              ) : (
                <p key={p.id}>{p.texto}</p>
              ),
            )}
            <p className="pt-2 font-script text-4xl text-gold">{t("abertura.assinatura")}</p>
          </div>
        </div>
      </section>
    </>
  );
});
