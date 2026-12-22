import { forwardRef } from "react";

import stillLife from "@/assets/still-life.jpg";
import { FOTO_URL } from "@/lib/presente";

export const Abertura = forwardRef<HTMLElement>(function Abertura(_, ref) {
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
          <p className="eyebrow">Para você</p>
          <h1 className="mt-6 font-display text-5xl italic leading-[0.95] text-cream sm:text-7xl">
            Para o meu
          </h1>
          <p className="-mt-2 font-script text-7xl leading-tight text-gold sm:text-9xl">
            Zé jacaré...
          </p>
          <p className="mt-8 max-w-lg border-l border-bordo pl-5 font-display text-xl italic text-cream/80">
            "...porque algumas histórias a gente não quer que terminem."
          </p>
        </div>
      </section>

      <section className="relative px-6 py-24">
        <div className="mx-auto grid max-w-5xl items-center gap-16 md:grid-cols-[0.9fr_1.1fr]">
          <figure className="polaroid reveal mx-auto w-full max-w-[340px] -rotate-3 transition-transform duration-700 hover:rotate-0">
            <img
              src={FOTO_URL}
              alt="Nossa foto"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover sepia-[0.15] saturate-[0.9]"
            />
            <figcaption className="mt-4 text-center font-script text-2xl text-ink">
              nós dois, em algum lugar do mundo
            </figcaption>
          </figure>

          <div className="space-y-5 text-xl leading-relaxed text-cream/85">
            <p>
              Eu poderia tentar escrever um texto enorme explicando tudo o que você significa para
              mim.
            </p>
            <p>
              Poderia falar sobre cada momento, cada conversa, cada risada, cada detalhe que fez
              você se tornar uma parte tão importante da minha vida.
            </p>
            <p>
              Mas acho que, no final das contas, algumas coisas simplesmente não cabem direito em
              palavras.
            </p>
            <p>
              Então eu só quero que você saiba que, entre todas as pessoas, lugares, momentos e
              caminhos que poderiam ter acontecido, eu sou muito feliz por ter encontrado você.
            </p>
            <p className="font-display text-2xl italic text-cream">
              E se eu pudesse escolher novamente, escolheria você.
            </p>
            <p className="pt-2 font-script text-4xl text-gold">Com amor, seu amorzinho ♡</p>
          </div>
        </div>
      </section>
    </>
  );
});
