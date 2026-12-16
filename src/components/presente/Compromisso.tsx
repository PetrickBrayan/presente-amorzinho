import { forwardRef, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { lerAssinatura, salvarAssinatura } from "@/lib/presente";
import { cn } from "@/lib/utils";

type Props = { onVoltar: () => void; onAssinar: () => void };

const CLAUSULAS: { titulo: string; textos: string[]; lista?: string[] }[] = [
  {
    titulo: "I — Da escolha",
    textos: [
      "Eu prometo continuar escolhendo você. Não somente nos dias bonitos, mas também nos dias comuns, nos dias cansativos e naqueles em que a vida parecer um pouco mais difícil.",
    ],
    lista: [
      "Escolher você mesmo quando a rotina tentar transformar tudo em costume.",
      "Ouvir seus sonhos, respeitar seus medos e comemorar suas conquistas como se fossem minhas também.",
      "Segurar sua mão nos momentos em que você precisar de força e aceitar a sua mão quando for a minha vez de precisar.",
      "Fazer da nossa casa um lugar onde exista paz, carinho, risada e espaço para sermos exatamente quem somos.",
    ],
  },
  {
    titulo: "II — Do nosso dia",
    textos: [
      "Prometo que, quando chegar o dia do nosso casamento, eu vou olhar para você e lembrar de todas as versões de nós que precisaram existir para chegarmos até ali. Vou lembrar do começo, das conversas, das brincadeiras, das dificuldades, dos planos e de tudo aquilo que somente nós entendemos.",
      "E, mesmo que o vestido, a música, o lugar ou a data sejam diferentes daqueles que hoje imaginamos, quero que uma coisa permaneça exatamente igual: a pessoa diante de mim será você.",
    ],
  },
  {
    titulo: "III — Da vida depois do sim",
    textos: [
      "Eu não quero que o casamento seja o fim de uma história bonita. Quero que seja o começo da parte em que a gente descobre como é dividir a vida de verdade.",
      "Quero chegar em casa e encontrar você. Quero preparar alguma coisa para nós. Quero aparecer com um pequeno presente porque passei por algum lugar e lembrei de você. Quero conhecer nossas manias, nossas rotinas, nossos lugares preferidos e até aquelas pequenas implicâncias que provavelmente vão continuar existindo depois do casamento.",
      "Eu não quero somente casar com você. Quero continuar construindo a nossa vida depois que a festa acabar.",
    ],
  },
  {
    titulo: "IV — Dos dias difíceis",
    textos: [
      "Prometo não achar que amar é viver somente de dias perfeitos. Quando houver contas, trabalho, preocupação, cansaço, silêncio ou qualquer outro peso, quero me lembrar de que o problema está de um lado e nós dois estamos do outro.",
      "Não prometo nunca errar. Prometo tentar reconhecer quando eu errar. Não prometo saber sempre o que dizer. Prometo não deixar de tentar conversar. E não prometo que todos os dias serão fáceis; prometo que, enquanto pudermos, não deixarei de escolher caminhar ao seu lado.",
    ],
  },
  {
    titulo: "V — Do futuro",
    textos: [
      "Não sei exatamente onde estaremos daqui a cinco, dez ou vinte anos. Não sei quantas mudanças a vida vai colocar no nosso caminho. Mas existe uma parte desse futuro que eu consigo imaginar com uma clareza bonita: eu quero descobrir tudo isso com você.",
      "Se for 2027, eu vou agradecer por termos chegado até lá. Se for depois, eu vou agradecer do mesmo jeito, porque a espera nunca será maior do que a vontade de viver a vida inteira ao seu lado.",
      "A data pode mudar. O sonho pode precisar esperar. O nosso desejo, porém, continua sendo o mesmo: nós dois.",
    ],
  },
];

export const Compromisso = forwardRef<HTMLElement, Props>(function Compromisso(
  { onVoltar, onAssinar },
  ref,
) {
  const [nome, setNome] = useState("");
  const [assinado, setAssinado] = useState<string | null>(null);
  const [recemAssinado, setRecemAssinado] = useState(false);
  const [shake, setShake] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const salvo = lerAssinatura();
    if (salvo) {
      setNome(salvo);
      setAssinado(salvo);
    }
  }, []);

  const assinar = () => {
    const n = nome.trim();
    if (!n) {
      inputRef.current?.focus();
      setShake((s) => s + 1);
      return;
    }
    salvarAssinatura(n);
    setAssinado(n);
    setRecemAssinado(true);
    onAssinar();
  };

  return (
    <section ref={ref} className="reveal relative px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Um documento para guardar entre nós</p>
        <h2 className="mt-5 font-display text-4xl italic text-cream sm:text-5xl">
          Carta de compromisso
        </h2>
        <p className="mt-3 font-type text-xs tracking-widest text-cream/50">
          Escrita em 3 de outubro de 2026
        </p>
      </div>

      <article className="paper print-area mx-auto mt-12 max-w-3xl rounded-[2px] p-3 sm:p-5">
        <div className="relative border-[3px] border-double border-bordo/50 px-6 py-12 sm:px-14">
          <header className="text-center">
            <p className="font-script text-6xl text-bordo">Carta de Compromisso</p>
            <p className="mt-2 font-type text-[0.65rem] uppercase tracking-[0.35em] text-ink-soft">
              Para dois corações que decidiram caminhar na mesma direção
            </p>
            <div className="mx-auto mt-6 flex items-center justify-center gap-3 text-bordo/60">
              <span className="h-px w-16 bg-current" />♡<span className="h-px w-16 bg-current" />
            </div>
          </header>

          <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink">
            <p>
              <span className="float-left mr-3 mt-1 font-display text-6xl leading-[0.8] text-bordo">
                M
              </span>
              eu amorzinho, existem documentos que servem para registrar negócios, datas e
              obrigações. Este não. Este existe somente para registrar uma vontade que mora em mim
              há algum tempo: a vontade de fazer da nossa história uma vida inteira.
            </p>
            <p>
              Eu quero casar com você. Quero viver aquele dia em que, depois de tantos planos,
              olhares e sonhos, nós finalmente estaremos diante de tudo aquilo que imaginamos
              juntos.
            </p>
            <p className="border-y border-bordo/20 py-5 text-center font-display text-2xl italic text-bordo-deep">
              Se depender do meu desejo, eu quero que o nosso casamento aconteça em 2027.
            </p>
            <p>
              Mas deixo isto escrito da maneira mais sincera que consigo: 2027 é o ano que eu
              desejo, não uma cobrança. Não existe neste papel uma data que valha mais do que nós
              dois.
            </p>
            <p>
              Se a vida trouxer alguma circunstância que nos faça esperar, nós esperaremos. Se
              precisarmos mudar a data, mudaremos. Se for necessário recomeçar os planos,
              recomeçaremos. Eu não quero um calendário perfeito; quero que, quando o nosso dia
              chegar, ele seja verdadeiramente nosso.
            </p>

            {CLAUSULAS.map((c) => (
              <div key={c.titulo} className="pt-4">
                <h3 className="font-display text-xl font-semibold italic text-petroleo">
                  {c.titulo}
                </h3>
                <div className="mt-3 space-y-4">
                  {c.textos.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                  {c.lista && (
                    <ul className="space-y-2 pl-1">
                      {c.lista.map((l) => (
                        <li key={l} className="flex gap-3">
                          <span className="text-bordo">♡</span>
                          <span>{l}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}

            <p className="pt-4">
              Portanto, deixo registrado neste pequeno documento que eu quero casar com você,
              construir uma casa com você, formar uma família com você e envelhecer descobrindo
              novas razões para continuar te escolhendo.
            </p>
            <p>
              E se algum dia nós encontrarmos esta carta anos depois, espero que possamos olhar um
              para o outro e sorrir, sabendo que aquilo que começou como uma promessa escrita em uma
              folha acabou virando a nossa vida.
            </p>
            <div className="space-y-1 pt-4 text-center font-script text-4xl text-bordo">
              <p>Eu escolho você.</p>
              <p>Eu quero me casar com você.</p>
              <p>Eu quero uma vida nossa.</p>
            </div>
          </div>

          {/* Assinatura */}
          <div className="relative mt-14 border-t border-ink/15 pt-10">
            <p className="text-center font-display text-lg italic text-ink-soft">
              Se você quiser guardar este momento comigo, escreva seu nome abaixo e assine este
              pequeno compromisso do nosso jeito.
            </p>
            <div className="mx-auto mt-8 max-w-sm">
              <input
                key={shake}
                ref={inputRef}
                type="text"
                maxLength={60}
                autoComplete="off"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Escreva seu nome aqui..."
                aria-label="Sua assinatura"
                className={cn(
                  "w-full border-b border-ink/40 bg-transparent pb-2 text-center font-script text-4xl text-bordo outline-none placeholder:font-display placeholder:text-lg placeholder:italic placeholder:text-ink/40 focus:border-bordo",
                  shake > 0 && "shake",
                )}
              />
              <p className="mt-2 text-center font-type text-[0.6rem] uppercase tracking-[0.35em] text-ink-soft">
                assinatura
              </p>
            </div>
            <div data-no-print className="mt-8 flex flex-wrap justify-center gap-4">
              <Button variant="bordo" size="pill" onClick={assinar}>
                ♡ Assinar nosso compromisso
              </Button>
              <Button
                variant="vintage"
                size="pill"
                onClick={onVoltar}
                className="border-ink/30 text-ink hover:bg-ink/5 hover:text-ink"
              >
                Voltar para a cartinha
              </Button>
              {assinado && (
                <Button
                  variant="vintage"
                  size="pill"
                  onClick={() => window.print()}
                  className="border-ink/30 text-ink hover:bg-ink/5 hover:text-ink"
                >
                  Salvar em PDF / imprimir
                </Button>
              )}
            </div>

            {assinado && (
              <>
                <div
                  className={cn(
                    "wax-seal mx-auto mt-10 grid h-32 w-32 rotate-[-8deg] place-items-center rounded-full text-center sm:absolute sm:-bottom-6 sm:-right-6 sm:mt-0",
                    recemAssinado && "animate-in zoom-in-150 fade-in duration-700",
                  )}
                >
                  <span className="font-script text-xl leading-[1.05]">
                    Aceito
                    <br />
                    nosso
                    <br />
                    compromisso
                  </span>
                </div>
                <p className="mt-6 text-center font-display text-lg italic text-bordo-deep sm:mt-10 sm:pr-28">
                  {recemAssinado
                    ? `Assinado por ${assinado}. Agora este pequeno papel também faz parte da nossa história.`
                    : `Assinado por ${assinado}. Que seja apenas o começo.`}
                </p>
              </>
            )}
          </div>
        </div>
      </article>

      <p className="mx-auto mt-14 max-w-xl text-center font-display text-xl italic leading-relaxed text-cream/80">
        Que 2027 seja o ano que hoje desejamos. E que, se a vida escolher outro momento para nós, a
        única coisa que nunca mude seja a vontade de continuar escrevendo essa história juntos.
      </p>
    </section>
  );
});
