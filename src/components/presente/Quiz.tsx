import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { opcoesDaPergunta, percentual, resultadoDoQuiz } from "@/lib/novas";
import { lerJSON, salvarJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { Avisar } from "./Avisar";
import { TituloSecao } from "./Secao";

export const QUIZ_KEY = "quiz_melhor";

export function Quiz({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c, t } = useConteudo();
  const perguntas = c.perguntas;
  const [indice, setIndice] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [fim, setFim] = useState(false);
  const [melhor, setMelhor] = useState<number>(() => lerJSON<number>(QUIZ_KEY, -1));

  if (perguntas.length === 0) return null;

  const atual = perguntas[Math.min(indice, perguntas.length - 1)]!;
  const respondeu = escolha !== null;

  const responder = (chave: string) => {
    if (respondeu) return;
    setEscolha(chave);
    if (chave === atual.correta) {
      setAcertos((a) => a + 1);
      onCoracoes?.(8);
    }
  };

  const avancar = () => {
    if (indice + 1 >= perguntas.length) {
      const pct = percentual(acertos, perguntas.length);
      if (pct > melhor) {
        setMelhor(pct);
        salvarJSON(QUIZ_KEY, pct);
      }
      setFim(true);
      if (pct >= 80) onCoracoes?.(60);
      return;
    }
    setIndice((i) => i + 1);
    setEscolha(null);
  };

  const recomecar = () => {
    setIndice(0);
    setEscolha(null);
    setAcertos(0);
    setFim(false);
  };

  const pct = percentual(acertos, perguntas.length);
  const resultado = resultadoDoQuiz(c.resultados, pct);

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow={t("quiz.eyebrow")} titulo={t("quiz.titulo")}>
        {t("quiz.sub")}
      </TituloSecao>

      <div className="mx-auto mt-12 max-w-xl">
        {!fim ? (
          <div className="paper reveal rounded-[2px] px-6 py-9 sm:px-10" key={atual.id}>
            <div className="flex items-center justify-between font-type text-[0.65rem] uppercase tracking-[0.3em] text-ink-soft">
              <span>
                Pergunta {indice + 1} de {perguntas.length}
              </span>
              <span>✓ {acertos}</span>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-ink/10">
              <div
                className="h-full bg-bordo transition-all duration-700"
                style={{ width: `${((indice + (respondeu ? 1 : 0)) / perguntas.length) * 100}%` }}
              />
            </div>

            <h3 className="mt-6 font-display text-2xl italic leading-snug text-bordo-deep">
              {atual.pergunta}
            </h3>

            <div className="mt-6 grid gap-3">
              {opcoesDaPergunta(atual).map((o) => {
                const certa = o.chave === atual.correta;
                const marcada = escolha === o.chave;
                return (
                  <button
                    key={o.chave}
                    type="button"
                    disabled={respondeu}
                    onClick={() => responder(o.chave)}
                    className={cn(
                      "rounded-sm border px-4 py-3 text-left text-lg transition-all duration-300",
                      !respondeu &&
                        "border-ink/20 bg-white/40 text-ink hover:border-bordo hover:bg-white/70",
                      respondeu && certa && "border-green-700 bg-green-700/15 text-ink",
                      respondeu && marcada && !certa && "shake border-bordo bg-bordo/15 text-ink",
                      respondeu && !certa && !marcada && "border-ink/10 text-ink/50",
                    )}
                  >
                    <span className="mr-3 font-type text-xs uppercase text-ink-soft">
                      {o.chave}
                    </span>
                    {o.texto}
                    {respondeu && certa && <span className="ml-2">✓</span>}
                  </button>
                );
              })}
            </div>

            {respondeu && (
              <div className="reveal mt-6 text-center" aria-live="polite">
                <p className="font-display text-lg italic text-bordo-deep">
                  {escolha === atual.correta ? "Isso! " : "Não foi dessa vez. "}
                  {atual.explicacao}
                </p>
                <Button variant="bordo" size="pill" className="mt-5" onClick={avancar}>
                  {indice + 1 >= perguntas.length ? "Ver resultado" : "Próxima →"}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="paper reveal rounded-[2px] px-8 py-12 text-center">
            <p className="font-type text-[0.65rem] uppercase tracking-[0.35em] text-ink-soft">
              Seu placar
            </p>
            <p className="mt-3 font-script text-7xl text-bordo">
              {acertos}/{perguntas.length}
            </p>
            <p className="font-type text-xs tracking-[0.3em] text-ink-soft">{pct}% DE ACERTOS</p>
            {resultado && (
              <>
                <h3 className="mt-6 font-display text-3xl italic text-bordo-deep">
                  {resultado.titulo}
                </h3>
                <p className="mt-3 text-lg text-ink">{resultado.texto}</p>
              </>
            )}
            {melhor >= 0 && (
              <p className="mt-5 font-type text-[0.65rem] tracking-[0.3em] text-ink-soft">
                MELHOR RESULTADO: {melhor}%
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button variant="bordo" size="pill" onClick={recomecar}>
                ↺ Jogar de novo
              </Button>
              <Avisar
                variant="vintage"
                className="border-ink/30 text-ink hover:bg-ink/5 hover:text-ink"
                texto={`Fiz o quiz do casal e acertei ${acertos} de ${perguntas.length} (${pct}%) ♡`}
                rotulo="Contar meu placar"
                rotuloCopiar="Copiar placar"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
