import { useEffect, useState } from "react";

import { useConteudo } from "@/lib/conteudoStore";
import { situacaoCapsula, textoFalta } from "@/lib/novas";
import { formatarDataBR } from "@/lib/modelo";
import { lerJSON, salvarJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { TituloSecao } from "./Secao";

export const CAPSULAS_KEY = "capsulas_lidas";

export function Capsulas({
  onCoracoes,
  agora,
}: {
  onCoracoes?: (n: number) => void;
  agora?: Date;
}) {
  const { c, t } = useConteudo();
  const [relogio, setRelogio] = useState(() => agora ?? new Date());
  const [aberta, setAberta] = useState<string | null>(null);
  const [lidas, setLidas] = useState<string[]>(() => lerJSON<string[]>(CAPSULAS_KEY, []));
  const [tremendo, setTremendo] = useState<string | null>(null);

  useEffect(() => {
    if (agora) return;
    const iv = window.setInterval(() => setRelogio(new Date()), 30000);
    return () => window.clearInterval(iv);
  }, [agora]);

  if (c.capsulas.length === 0) return null;

  const tocar = (id: string, data: string) => {
    const s = situacaoCapsula(data, relogio);
    if (!s.aberta) {
      setTremendo(id);
      window.setTimeout(() => setTremendo(null), 600);
      return;
    }
    if (aberta === id) {
      setAberta(null);
      return;
    }
    setAberta(id);
    if (!lidas.includes(id)) {
      const novas = [...lidas, id];
      setLidas(novas);
      salvarJSON(CAPSULAS_KEY, novas);
      onCoracoes?.(40);
    }
  };

  const aberto = c.capsulas.find((x) => x.id === aberta);

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow={t("capsulas.eyebrow")} titulo={t("capsulas.titulo")}>
        {t("capsulas.sub")}
      </TituloSecao>

      <div className="mx-auto mt-12 grid max-w-3xl gap-4">
        {c.capsulas.map((cap) => {
          const s = situacaoCapsula(cap.data, relogio);
          const lida = lidas.includes(cap.id);
          return (
            <button
              key={cap.id}
              type="button"
              onClick={() => tocar(cap.id, cap.data)}
              aria-expanded={aberta === cap.id}
              className={cn(
                "group relative flex items-center gap-5 rounded-sm border p-5 text-left backdrop-blur-md transition-all duration-500",
                s.aberta
                  ? "border-gold/50 bg-card hover:-translate-y-0.5 hover:border-gold"
                  : "border-cream/10 bg-black/20",
                aberta === cap.id && "border-gold bg-bordo/25 shadow-glow",
                tremendo === cap.id && "shake",
              )}
            >
              <span
                className={cn(
                  "grid h-14 w-14 shrink-0 place-items-center rounded-full border text-3xl",
                  s.aberta ? "border-gold/60" : "border-cream/15 grayscale",
                )}
              >
                {s.aberta ? cap.emoji : "🔒"}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block font-display text-xl italic",
                    s.aberta ? "text-cream" : "text-cream/50",
                  )}
                >
                  {s.aberta ? cap.titulo : "Carta trancada"}
                </span>
                <span className="mt-1 block font-type text-[0.65rem] uppercase tracking-[0.25em] text-gold">
                  {formatarDataBR(cap.data)} · {lida && s.aberta ? "já lida ✓" : textoFalta(s)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {aberto && (
        <article
          key={aberto.id}
          className="paper reveal mx-auto mt-10 max-w-2xl rounded-[2px] px-7 py-12 sm:px-12"
          aria-live="polite"
        >
          <p className="font-type text-[0.65rem] uppercase tracking-[0.35em] text-ink-soft">
            {formatarDataBR(aberto.data)}
          </p>
          <h3 className="mt-4 font-script text-5xl text-bordo">{aberto.titulo}</h3>
          <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-ink sm:text-xl">
            {aberto.carta}
          </p>
          <p className="mt-8 text-right font-script text-3xl text-bordo">seu amorzinho ♡</p>
        </article>
      )}
    </section>
  );
}
