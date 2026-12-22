import { forwardRef } from "react";

import rose from "@/assets/rose.png";
import { Button } from "@/components/ui/button";

type Props = { onVoltar: () => void; onCompromisso: () => void };

const PARAGRAFOS = [
  "Tem uma coisa que talvez eu não fale tantas vezes quanto deveria, mas que passa pela minha cabeça mais do que você imagina: eu não vejo a hora de casar com você.",
  "Eu não penso somente naquele dia bonito, com você de branco e eu te olhando, tentando fingir que não estou completamente emocionado. Eu penso principalmente em tudo que vem depois.",
  "__Eu sonho com a nossa vida juntos.",
  "Penso em ter uma casa que seja nossa. Em chegar em casa depois de um dia cansativo e saber que vou encontrar você. Em poder te chamar de minha esposa e ainda sentir aquela felicidade meio absurda de pensar que a pessoa que está ali comigo é justamente você.",
  "Penso nas coisas simples também. Em preparar alguma coisa para você. Em chegar depois de você e aparecer com um presentinho porque lembrei de alguma coisa que você gosta. Em descobrir nossas pequenas rotinas, nossos lugares preferidos e aquelas brincadeiras que provavelmente só nós dois vamos entender.",
  "Quero estar presente nos dias incríveis e também nos dias comuns. Nos dias em que a gente estiver comemorando alguma conquista e nos dias em que tudo parecer dar errado.",
  "__Eu não quero apenas casar com você. Eu quero construir uma vida com você.",
  'Quero que a palavra "casa" tenha o seu abraço. Quero que "família" tenha nós dois. Quero que "futuro" seja uma coisa que a gente imagine juntos.',
  "E se um dia a nossa vida estiver cheia de contas, trabalho, responsabilidades, bagunça, cansaço e aqueles dias em que nada dá certo, eu ainda quero poder olhar para você e saber que somos nós contra o mundo.",
  "Porque no fim das contas, não é uma vida perfeita que eu imagino. É uma vida nossa.",
  "Com nossos momentos bons, nossas implicâncias, nossas risadas, nossos planos, nossos erros, nossas conquistas e um monte de histórias que ainda nem existem.",
  "Eu ainda não sei exatamente como será o nosso futuro. Mas tem uma coisa que eu sei: eu quero descobrir tudo isso com você.",
];

export const Carta = forwardRef<HTMLElement, Props>(function Carta(
  { onVoltar, onCompromisso },
  ref,
) {
  return (
    <section ref={ref} className="reveal relative px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Uma coisa que eu ainda sonho em viver</p>
        <h2 className="mt-5 font-display text-4xl italic text-cream sm:text-5xl">
          Para minha futura esposa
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
          Para guardar no coração
        </p>
        <p className="mt-6 font-script text-5xl text-bordo">Meu amorzinho,</p>
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink sm:text-xl">
          {PARAGRAFOS.map((p) =>
            p.startsWith("__") ? (
              <p key={p} className="font-display text-xl italic text-bordo-deep sm:text-2xl">
                {p.slice(2)}
              </p>
            ) : (
              <p key={p}>{p}</p>
            ),
          )}
        </div>
        <div className="mt-10 text-right">
          <p className="font-display italic text-ink-soft">Com todo o meu amor,</p>
          <p className="font-script text-4xl text-bordo">seu amorzinho ♡</p>
        </div>
        <p className="mt-10 border-t border-ink/15 pt-6 text-center font-type text-xs tracking-wider text-ink-soft">
          e que esse seja só o começo da nossa história
        </p>
      </article>

      <div className="mx-auto mt-20 max-w-xl text-center">
        <span className="font-display text-3xl text-bordo">♡</span>
        <h3 className="mt-3 font-display text-3xl italic text-cream">Tem mais uma coisa...</h3>
        <p className="mt-5 text-xl text-cream/85">
          Se um dia você esquecer o quanto eu te amo, volte aqui.
        </p>
        <p className="mt-3 font-display text-xl italic text-cream">
          E se eu pudesse escolher novamente, escolheria você.
        </p>
        <p className="mt-3 text-lg text-muted-foreground">
          Nossa história ainda tem muita coisa para viver.
        </p>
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
