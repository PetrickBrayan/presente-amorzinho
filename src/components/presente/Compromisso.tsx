import { forwardRef, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { lerAssinatura, salvarAssinatura } from "@/lib/presente";
import { cn } from "@/lib/utils";

type Props = { onVoltar: () => void; onAssinar: () => void };

export const Compromisso = forwardRef<HTMLElement, Props>(function Compromisso(
  { onVoltar, onAssinar },
  ref,
) {
  const { c, t } = useConteudo();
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
        <p className="eyebrow">{t("compromisso.eyebrow")}</p>
        <h2 className="mt-5 font-display text-4xl italic text-cream sm:text-5xl">
          {t("compromisso.titulo")}
        </h2>
        <p className="mt-3 font-type text-xs tracking-widest text-cream/50">
          {t("compromisso.data")}
        </p>
      </div>

      <article className="paper print-area mx-auto mt-12 max-w-3xl rounded-[2px] p-3 sm:p-5">
        <div className="relative border-[3px] border-double border-bordo/50 px-6 py-12 sm:px-14">
          <header className="text-center">
            <p className="font-script text-6xl text-bordo">{t("compromisso.cabecalho")}</p>
            <p className="mt-2 font-type text-[0.65rem] uppercase tracking-[0.35em] text-ink-soft">
              {t("compromisso.subtitulo")}
            </p>
            <div className="mx-auto mt-6 flex items-center justify-center gap-3 text-bordo/60">
              <span className="h-px w-16 bg-current" />♡<span className="h-px w-16 bg-current" />
            </div>
          </header>

          <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink">
            {c.compromissoAbertura.map((p, i) =>
              p.destaque ? (
                <p
                  key={p.id}
                  className="border-y border-bordo/20 py-5 text-center font-display text-2xl italic text-bordo-deep"
                >
                  {p.texto}
                </p>
              ) : i === 0 ? (
                <p key={p.id}>
                  <span className="float-left mr-3 mt-1 font-display text-6xl leading-[0.8] text-bordo">
                    {p.texto.slice(0, 1)}
                  </span>
                  {p.texto.slice(1)}
                </p>
              ) : (
                <p key={p.id}>{p.texto}</p>
              ),
            )}

            {c.clausulas.map((cl) => {
              const textos = cl.textos.split(/\n\s*\n/).filter((x) => x.trim());
              const lista = cl.lista.split("\n").filter((x) => x.trim());
              return (
                <div key={cl.id} className="pt-4">
                  <h3 className="font-display text-xl font-semibold italic text-petroleo">
                    {cl.titulo}
                  </h3>
                  <div className="mt-3 space-y-4">
                    {textos.map((tx, i) => (
                      <p key={i}>{tx}</p>
                    ))}
                    {lista.length > 0 && (
                      <ul className="space-y-2 pl-1">
                        {lista.map((l, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="text-bordo">♡</span>
                            <span>{l}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}

            {c.compromissoFecho.map((p, i) => (
              <p key={p.id} className={i === 0 ? "pt-4" : undefined}>
                {p.texto}
              </p>
            ))}
            <div className="space-y-1 pt-4 text-center font-script text-4xl text-bordo">
              {c.juramentos.map((j) => (
                <p key={j.id}>{j.texto}</p>
              ))}
            </div>
          </div>

          {/* Assinatura */}
          <div className="relative mt-14 border-t border-ink/15 pt-10">
            <p className="text-center font-display text-lg italic text-ink-soft">
              {t("compromisso.convite")}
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
        {t("compromisso.frase")}
      </p>
    </section>
  );
});
