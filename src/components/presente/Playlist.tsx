import { useConteudo } from "@/lib/conteudoStore";
import { cn } from "@/lib/utils";

import { TituloSecao } from "./Secao";

export function Playlist({
  faixaAtual,
  tocando,
  onTocar,
}: {
  faixaAtual: number;
  tocando: boolean;
  onTocar: (indice: number) => void;
}) {
  const { c, t } = useConteudo();
  if (c.musicas.length === 0) return null;

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow={t("playlist.eyebrow")} titulo={t("playlist.titulo")}>
        {t("playlist.sub")}
      </TituloSecao>

      <ol className="mx-auto mt-12 max-w-2xl space-y-4">
        {c.musicas.map((m, i) => {
          const indice = m.faixaId ? c.faixas.findIndex((f) => f.id === m.faixaId) : -1;
          const agora = indice >= 0 && indice === faixaAtual && tocando;
          return (
            <li
              key={m.id}
              className={cn(
                "relative overflow-hidden rounded-sm border bg-card p-5 backdrop-blur-md transition-all duration-500 sm:p-6",
                agora ? "border-gold shadow-glow" : "border-gold/20",
              )}
            >
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    "grid h-12 w-12 shrink-0 place-items-center rounded-full border font-type text-sm",
                    agora ? "border-gold bg-gold text-ink" : "border-gold/40 text-gold",
                  )}
                >
                  {agora ? (
                    <span className="equalizador" aria-label="tocando agora">
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-2xl italic text-cream">{m.titulo}</h3>
                  {m.artista && (
                    <p className="font-type text-[0.65rem] uppercase tracking-[0.3em] text-gold">
                      {m.artista}
                    </p>
                  )}
                  <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-cream/80">
                    {m.historia}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {indice >= 0 && (
                      <button
                        type="button"
                        onClick={() => onTocar(indice)}
                        className="rounded-full border border-gold/50 px-4 py-2 font-type text-[0.65rem] uppercase tracking-[0.25em] text-gold transition-colors hover:bg-gold/10"
                      >
                        {agora ? "♫ Tocando na vitrola" : "▶ Tocar na vitrola"}
                      </button>
                    )}
                    {m.link && (
                      <a
                        href={m.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-cream/30 px-4 py-2 font-type text-[0.65rem] uppercase tracking-[0.25em] text-cream/80 transition-colors hover:bg-cream/10"
                      >
                        Ouvir ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
