import { useEffect, useRef, useState, type TouchEvent } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { formatarDataBR, urlDoSite, type Foto } from "@/lib/modelo";
import { corDaFita, inclinacao } from "@/lib/novas";
import { lerJSON, salvarJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { TituloSecao } from "./Secao";

export const FAVORITAS_KEY = "album_favoritas";

/** True quando o elemento aparece na tela (para o efeito de "revelação"). */
function useVisivel<T extends Element>() {
  const ref = useRef<T>(null);
  const [visivel, setVisivel] = useState(typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVisivel(true);
          obs.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visivel };
}

function Imagem({
  foto,
  className,
  revelar = true,
}: {
  foto: Foto;
  className?: string;
  revelar?: boolean;
}) {
  const [erro, setErro] = useState(false);
  const { ref, visivel } = useVisivel<HTMLDivElement>();
  if (erro) {
    return (
      <div
        className={cn(
          "grid place-items-center bg-gradient-to-br from-bordo/40 to-bosque-deep text-center",
          className,
        )}
      >
        <span className="px-4 font-display text-sm italic text-cream/70">
          🌹 foto não encontrada
        </span>
      </div>
    );
  }
  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <img
        src={urlDoSite(foto.src)}
        alt={foto.legenda || "Foto do nosso álbum"}
        loading="lazy"
        onError={() => setErro(true)}
        className={cn(
          "h-full w-full object-cover revelacao",
          revelar && !visivel && "revelacao-escura",
        )}
      />
    </div>
  );
}

function Polaroid({
  foto,
  indice,
  semente,
  virada,
  favorita,
  onVirar,
  onFavoritar,
  onAmpliar,
}: {
  foto: Foto;
  indice: number;
  semente: number;
  virada: boolean;
  favorita: boolean;
  onVirar: () => void;
  onFavoritar: () => void;
  onAmpliar: () => void;
}) {
  return (
    <figure
      className="polaroid-mesa relative"
      style={{ "--rot": `${inclinacao(foto.id, semente)}deg` } as React.CSSProperties}
    >
      <span
        className="fita"
        aria-hidden="true"
        style={{ background: corDaFita(foto.id, semente) }}
      />
      <div className="perspectiva">
        <div className={cn("flip", virada && "flip-virada")}>
          {/* frente */}
          <button
            type="button"
            onClick={onVirar}
            aria-label={`Virar a foto: ${foto.legenda || `foto ${indice + 1}`}`}
            aria-pressed={virada}
            className="face polaroid block w-full cursor-pointer text-left"
            tabIndex={virada ? -1 : 0}
          >
            <Imagem foto={foto} className="aspect-square w-full" />
            <span className="mt-3 block min-h-10 text-center font-script text-2xl leading-tight text-ink">
              {foto.legenda}
            </span>
            {foto.data && (
              <span className="mt-1 block text-right font-type text-[0.55rem] tracking-[0.25em] text-ink-soft">
                {formatarDataBR(foto.data)}
              </span>
            )}
          </button>

          {/* verso */}
          <button
            type="button"
            onClick={onVirar}
            aria-label="Virar de volta"
            className="face verso paper block w-full cursor-pointer overflow-hidden px-4 py-5 text-left"
            tabIndex={virada ? 0 : -1}
          >
            <span className="block font-type text-[0.55rem] uppercase tracking-[0.3em] text-ink-soft">
              Foto nº {String(indice + 1).padStart(2, "0")}
              {foto.data && ` · ${formatarDataBR(foto.data)}`}
            </span>
            <span className="mt-3 block whitespace-pre-line font-script text-2xl leading-snug text-bordo-deep">
              {foto.verso || foto.legenda || "Um pedacinho da nossa história."}
            </span>
            <span className="selo-verso" aria-hidden="true">
              ♡
            </span>
          </button>
        </div>
      </div>

      <figcaption className="mt-3 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={onFavoritar}
          aria-pressed={favorita}
          aria-label={favorita ? "Tirar dos favoritos" : "Favoritar"}
          className={cn(
            "grid h-9 w-9 place-items-center rounded-full border text-lg transition-all",
            favorita
              ? "border-bordo bg-bordo text-cream shadow-glow"
              : "border-cream/30 text-cream/70 hover:border-gold hover:text-gold",
          )}
        >
          {favorita ? "♥" : "♡"}
        </button>
        <button
          type="button"
          onClick={onAmpliar}
          aria-label="Ampliar foto"
          className="grid h-9 w-9 place-items-center rounded-full border border-cream/30 text-cream/70 transition-colors hover:border-gold hover:text-gold"
        >
          ⤢
        </button>
      </figcaption>
    </figure>
  );
}

function Lightbox({
  fotos,
  indice,
  onMudar,
  onFechar,
}: {
  fotos: Foto[];
  indice: number;
  onMudar: (i: number) => void;
  onFechar: () => void;
}) {
  const foto = fotos[indice];
  const inicioToque = useRef<number | null>(null);
  const anterior = () => onMudar((indice - 1 + fotos.length) % fotos.length);
  const proxima = () => onMudar((indice + 1) % fotos.length);

  useEffect(() => {
    const aoTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
      if (e.key === "ArrowLeft") anterior();
      if (e.key === "ArrowRight") proxima();
    };
    window.addEventListener("keydown", aoTecla);
    return () => window.removeEventListener("keydown", aoTecla);
  });

  if (!foto) return null;

  const aoSoltar = (e: TouchEvent) => {
    if (inicioToque.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - inicioToque.current;
    inicioToque.current = null;
    if (Math.abs(dx) > 50) {
      if (dx > 0) anterior();
      else proxima();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Foto ampliada"
      className="fixed inset-0 z-[88] grid place-items-center bg-black/90 px-4 py-6 backdrop-blur-sm"
      onClick={onFechar}
      onTouchStart={(e) => (inicioToque.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={aoSoltar}
    >
      <div className="reveal w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="polaroid">
          <Imagem foto={foto} revelar={false} className="max-h-[60vh] w-full" />
          <p className="mt-3 text-center font-script text-3xl text-ink">{foto.legenda}</p>
          {foto.data && (
            <p className="text-right font-type text-[0.6rem] tracking-[0.25em] text-ink-soft">
              {formatarDataBR(foto.data)}
            </p>
          )}
        </div>
        {foto.verso && (
          <p className="mt-4 whitespace-pre-line text-center font-display text-lg italic text-cream/90">
            {foto.verso}
          </p>
        )}
        <div className="mt-5 flex items-center justify-between">
          <Button
            variant="vintage"
            size="pill"
            className="px-4"
            onClick={anterior}
            aria-label="Foto anterior"
          >
            ←
          </Button>
          <span className="font-type text-xs tracking-[0.3em] text-cream/60">
            {indice + 1} / {fotos.length}
          </span>
          <Button
            variant="vintage"
            size="pill"
            className="px-4"
            onClick={proxima}
            aria-label="Próxima foto"
          >
            →
          </Button>
        </div>
        <div className="mt-4 text-center">
          <Button variant="gold" size="pill" onClick={onFechar}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Album({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c, t } = useConteudo();
  const [viradas, setViradas] = useState<string[]>([]);
  const [favoritas, setFavoritas] = useState<string[]>(() => lerJSON<string[]>(FAVORITAS_KEY, []));
  const [semente, setSemente] = useState(0);
  const [ampliada, setAmpliada] = useState<number | null>(null);

  if (c.fotos.length === 0) return null;

  const virar = (id: string) =>
    setViradas((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));

  const favoritar = (id: string) => {
    const nova = favoritas.includes(id) ? favoritas.filter((x) => x !== id) : [...favoritas, id];
    setFavoritas(nova);
    salvarJSON(FAVORITAS_KEY, nova);
    if (nova.length > favoritas.length) onCoracoes?.(10);
  };

  const total = favoritas.filter((f) => c.fotos.some((x) => x.id === f)).length;

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow={t("album.eyebrow")} titulo={t("album.titulo")}>
        {t("album.sub")}
      </TituloSecao>

      <div className="mesa-album mx-auto mt-12 max-w-5xl rounded-2xl px-4 py-12 sm:px-10">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 md:grid-cols-3">
          {c.fotos.map((f, i) => (
            <li key={f.id}>
              <Polaroid
                foto={f}
                indice={i}
                semente={semente}
                virada={viradas.includes(f.id)}
                favorita={favoritas.includes(f.id)}
                onVirar={() => virar(f.id)}
                onFavoritar={() => favoritar(f.id)}
                onAmpliar={() => setAmpliada(i)}
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <p className="font-type text-xs tracking-[0.3em] text-cream/60">
          ♥ {total} {total === 1 ? "FAVORITA" : "FAVORITAS"} · {c.fotos.length} FOTOS
        </p>
        <Button variant="vintage" size="pill" onClick={() => setSemente((s) => s + 1)}>
          ↻ Bagunçar a mesa
        </Button>
      </div>

      {ampliada !== null && (
        <Lightbox
          fotos={c.fotos}
          indice={Math.min(ampliada, c.fotos.length - 1)}
          onMudar={setAmpliada}
          onFechar={() => setAmpliada(null)}
        />
      )}
    </section>
  );
}
