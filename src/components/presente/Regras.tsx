import { useState } from "react";

import { Button } from "@/components/ui/button";
import { PARA_ROTULO, TEXTO_NOVA_REGRA } from "@/lib/conteudo";
import { useConteudo } from "@/lib/conteudoStore";
import { lerJSON, salvarJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { Avisar } from "./Avisar";
import { TituloSecao } from "./Secao";

export const REGRAS_KEY = "regras_aceitas";

export function Regras({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c } = useConteudo();
  const REGRAS = c.regras;
  const [aceitas, setAceitas] = useState<string[]>(() => lerJSON<string[]>(REGRAS_KEY, []));
  const [proposta, setProposta] = useState("");
  const [enviada, setEnviada] = useState("");

  const total = REGRAS.length;
  const firmado = aceitas.length >= total;

  const alternar = (id: string) => {
    const nova = aceitas.includes(id) ? aceitas.filter((x) => x !== id) : [...aceitas, id];
    setAceitas(nova);
    salvarJSON(REGRAS_KEY, nova);
    if (nova.length === total) onCoracoes?.(70);
    else if (nova.length > aceitas.length) onCoracoes?.(4);
  };

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow="Letra miúda, mas bem feita" titulo="As regras do nosso namoro">
        Todo reino tem as suas leis. Leia com calma e toque em cada uma para concordar.
      </TituloSecao>

      <div className="mx-auto mt-12 max-w-2xl">
        <div
          className="mb-6 h-1.5 overflow-hidden rounded-full bg-cream/15"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={aceitas.length}
          aria-label="Regras aceitas"
        >
          <div
            className="h-full rounded-full bg-gold transition-all duration-700"
            style={{ width: `${(aceitas.length / total) * 100}%` }}
          />
        </div>

        <ol className="space-y-3">
          {REGRAS.map((r, i) => {
            const ok = aceitas.includes(r.id);
            return (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => alternar(r.id)}
                  aria-pressed={ok}
                  className={cn(
                    "group flex w-full items-start gap-4 rounded-sm border p-4 text-left transition-all duration-500 sm:p-5",
                    ok
                      ? "paper border-bordo/40"
                      : "border-gold/20 bg-card backdrop-blur-md hover:-translate-y-0.5 hover:border-gold/60",
                    r.para === "ouro" && !ok && "border-gold/60 shadow-glow",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border font-type text-sm transition-colors duration-500",
                      ok ? "border-bordo bg-bordo text-cream" : "border-gold/50 text-gold",
                    )}
                    aria-hidden="true"
                  >
                    {ok ? "✓" : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "font-type text-[0.6rem] uppercase tracking-[0.3em]",
                        ok ? "text-bordo" : "text-gold",
                      )}
                    >
                      {PARA_ROTULO[r.para]}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block text-lg leading-relaxed sm:text-xl",
                        ok ? "text-ink" : "text-cream/90",
                      )}
                    >
                      {r.texto}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <p className="mt-5 text-center font-type text-xs tracking-[0.3em] text-cream/60">
          {aceitas.length} DE {total} REGRAS ACEITAS
        </p>

        {firmado && (
          <div className="paper reveal mt-8 rounded-[2px] px-8 py-10 text-center">
            <span className="inline-block -rotate-6 rounded-sm border-[3px] border-bordo px-4 py-1 font-type text-lg font-bold tracking-[0.3em] text-bordo">
              ACORDO FIRMADO
            </span>
            <p className="mt-5 font-display text-xl italic text-bordo-deep">
              Agora é oficial: o reino tem leis, e elas são feitas de carinho.
            </p>
            <div className="mt-6 flex justify-center">
              <Avisar
                variant="vintage"
                className="border-ink/30 text-ink hover:bg-ink/5 hover:text-ink"
                texto={c.config.mensagemAcordo}
                rotulo="Avisar que concordei ♡"
                rotuloCopiar="Copiar aviso"
              />
            </div>
          </div>
        )}

        {/* emenda: ela pode propor uma regra nova */}
        <div className="mt-12 rounded-sm border border-dashed border-gold/40 p-6 text-center">
          <h3 className="font-display text-2xl italic text-cream">Quer propor uma regra nova?</h3>
          <p className="mt-2 text-lg text-muted-foreground">
            Toda constituição aceita emendas. Escreva a sua e me mande.
          </p>
          <label htmlFor="nova-regra" className="sr-only">
            Sua regra nova
          </label>
          <textarea
            id="nova-regra"
            value={proposta}
            onChange={(e) => {
              setProposta(e.target.value);
              setEnviada("");
            }}
            rows={3}
            maxLength={240}
            placeholder="Ex.: toda sexta é dia de sobremesa"
            className="mt-4 w-full resize-none rounded-sm border border-gold/30 bg-black/20 px-4 py-3 text-lg text-cream outline-none placeholder:text-cream/40 focus:border-gold"
          />
          {enviada ? (
            <div className="mt-4 flex justify-center">
              <Avisar
                texto={TEXTO_NOVA_REGRA(enviada)}
                rotulo="Enviar minha regra ♡"
                rotuloCopiar="Copiar minha regra"
              />
            </div>
          ) : (
            <Button
              variant="gold"
              size="pill"
              className="mt-4"
              disabled={!proposta.trim()}
              onClick={() => setEnviada(proposta.trim())}
            >
              Propor regra
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
