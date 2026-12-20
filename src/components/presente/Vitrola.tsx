import { Pause, Play, SkipForward } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { formatarTempo } from "@/lib/tempo";
import { cn } from "@/lib/utils";

type Props = {
  faixa: number;
  tocando: boolean;
  status: string;
  onAlternar: () => void;
  onProxima: () => void;
  onEscolher: (i: number) => void;
  audioRef: RefObject<HTMLAudioElement | null>;
  onSegredo?: () => void;
};

/** Barra de progresso: escuta o <audio> por conta própria, sem re-renderizar a página toda. */
function Progresso({ audioRef }: { audioRef: RefObject<HTMLAudioElement | null> }) {
  const [tempo, setTempo] = useState(0);
  const [duracao, setDuracao] = useState(0);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const atualizar = () => {
      setTempo(a.currentTime || 0);
      setDuracao(Number.isFinite(a.duration) ? a.duration : 0);
    };
    const eventos = ["timeupdate", "loadedmetadata", "durationchange", "emptied"] as const;
    eventos.forEach((e) => a.addEventListener(e, atualizar));
    atualizar();
    return () => eventos.forEach((e) => a.removeEventListener(e, atualizar));
  }, [audioRef]);

  const buscar = (valor: number) => {
    const a = audioRef.current;
    if (a && duracao) a.currentTime = valor;
    setTempo(valor);
  };

  return (
    <div className="mt-6">
      <input
        type="range"
        min={0}
        max={duracao || 1}
        step={1}
        value={Math.min(tempo, duracao || 1)}
        disabled={!duracao}
        onChange={(e) => buscar(Number(e.target.value))}
        aria-label="Posição da música"
        className="h-1 w-full cursor-pointer accent-gold disabled:cursor-default disabled:opacity-40"
      />
      <div className="mt-2 flex justify-between font-type text-[0.65rem] tracking-[0.2em] text-cream/60">
        <span>{formatarTempo(tempo)}</span>
        <span>{formatarTempo(duracao)}</span>
      </div>
    </div>
  );
}

export function Vitrola({
  faixa,
  tocando,
  status,
  onAlternar,
  onProxima,
  onEscolher,
  audioRef,
  onSegredo,
}: Props) {
  const FAIXAS = useConteudo().c.faixas;
  const atual = FAIXAS[faixa] ?? FAIXAS[0];
  const toques = useRef(0);
  const ultimo = useRef(0);

  // Segredo: 7 toques seguidos no disco.
  const aoTocarNoDisco = () => {
    const agora = Date.now();
    toques.current = agora - ultimo.current < 1500 ? toques.current + 1 : 1;
    ultimo.current = agora;
    if (toques.current >= 7) {
      toques.current = 0;
      onSegredo?.();
    }
  };

  if (!atual) return null;

  return (
    <section className="relative px-6 py-24">
      <div className="mx-auto grid max-w-5xl items-center gap-14 rounded-sm border border-gold/15 bg-card p-8 backdrop-blur-md sm:p-12 md:grid-cols-[1fr_1.1fr]">
        {/* Toca-discos */}
        <div className="relative mx-auto aspect-square w-full max-w-[340px]">
          <div className="absolute inset-0 rounded-sm bg-gradient-to-br from-petroleo-deep to-bosque-deep shadow-polaroid" />
          <div
            className="vinyl vinyl-spin absolute inset-[9%] cursor-pointer"
            data-playing={tocando}
            onClick={aoTocarNoDisco}
          >
            <div className="vinyl-label">
              <div className="text-center leading-none">
                <p className="font-script text-xl text-cream">Lana</p>
                <p className="mt-1 font-type text-[0.45rem] tracking-[0.3em] text-gold">DEL REY</p>
              </div>
            </div>
          </div>
          {/* Braço */}
          <div
            className="tonearm absolute right-[4%] top-[4%] h-[62%] w-[34%]"
            data-playing={tocando}
            aria-hidden="true"
          >
            <span className="absolute right-[8%] top-0 h-7 w-7 rounded-full bg-gradient-gold shadow-gold" />
            <span className="absolute right-[18%] top-[6%] h-[88%] w-[5px] origin-top rotate-[14deg] rounded-full bg-gradient-gold" />
            <span className="absolute bottom-0 left-[38%] h-6 w-3 rotate-[14deg] rounded-sm bg-cream/90" />
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="eyebrow">Nossa vitrola</p>
          <h2 className="mt-4 font-script text-6xl leading-none text-cream sm:text-7xl">
            {atual.nome}
          </h2>
          <p className="mt-4 font-display text-lg italic text-muted-foreground">
            {atual.descricao}
          </p>
          <p className="mt-6 flex items-center gap-3 font-type text-xs uppercase tracking-[0.3em] text-gold">
            <span
              className={cn("h-2 w-2 rounded-full bg-bordo", tocando && "animate-pulse bg-gold")}
            />
            {status}
          </p>

          <Progresso audioRef={audioRef} />

          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="gold" size="pill" onClick={onAlternar}>
              {tocando ? <Pause /> : <Play />}
              {tocando ? "Pausar" : "Tocar"}
            </Button>
            <Button variant="vintage" size="pill" onClick={onProxima}>
              <SkipForward /> Trocar música
            </Button>
          </div>

          <ol className="mt-9 divide-y divide-gold/10 border-y border-gold/10">
            {FAIXAS.map((f, i) => (
              <li key={f.arquivo}>
                <button
                  onClick={() => onEscolher(i)}
                  className={cn(
                    "flex w-full items-baseline gap-4 py-3 text-left transition-colors hover:text-cream",
                    i === faixa ? "text-cream" : "text-cream/55",
                  )}
                >
                  <span className="font-type text-xs text-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-lg italic">{f.nome}</span>
                  {i === faixa && tocando && (
                    <span className="ml-auto font-type text-[0.6rem] tracking-[0.3em] text-bordo">
                      ♪ TOCANDO
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Disquinho flutuante para pausar/tocar em qualquer parte da página. */
export function MiniVitrola({ tocando, onAlternar }: { tocando: boolean; onAlternar: () => void }) {
  return (
    <button
      onClick={onAlternar}
      aria-label={tocando ? "Pausar música" : "Tocar música"}
      className="fixed bottom-5 right-5 z-[70] h-14 w-14 rounded-full shadow-glow transition-transform hover:scale-105"
    >
      <span className="vinyl vinyl-spin absolute inset-0" data-playing={tocando}>
        <span className="vinyl-label">
          {tocando ? (
            <Pause className="h-3 w-3 text-cream" />
          ) : (
            <Play className="h-3 w-3 text-cream" />
          )}
        </span>
      </span>
    </button>
  );
}
