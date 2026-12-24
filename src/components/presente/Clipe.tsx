import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

/**
 * Botões "Assistir ao clipe" e "Baixar clipe". O vídeo abre numa janela e só é baixado
 * quando a pessoa aperta o play (preload="none"), para não pesar no celular.
 */
export function Clipe({
  titulo,
  url,
  poster,
  arquivo,
}: {
  titulo: string;
  url: string;
  poster: string;
  arquivo: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState(false);
  const fechar = useRef<HTMLButtonElement>(null);
  const gatilho = useRef<HTMLButtonElement>(null);

  const fecharJanela = () => {
    setAberto(false);
    setErro(false);
    gatilho.current?.focus();
  };

  useEffect(() => {
    if (!aberto) return;
    fechar.current?.focus();
    const aoTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        setErro(false);
      }
    };
    window.addEventListener("keydown", aoTecla);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", aoTecla);
      document.body.style.overflow = antes;
    };
  }, [aberto]);

  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Button
        ref={gatilho}
        variant="gold"
        size="pill"
        aria-label={`Assistir ao clipe: ${titulo}`}
        onClick={() => setAberto(true)}
      >
        ▶ Assistir ao clipe
      </Button>
      <Button asChild variant="vintage" size="pill">
        <a href={url} download={arquivo} aria-label={`Baixar clipe: ${titulo}`}>
          ⬇ Baixar clipe
        </a>
      </Button>

      {aberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`clipe-${arquivo}`}
          className="fixed inset-0 z-[90] grid place-items-center bg-black/85 px-4 py-6 backdrop-blur-sm"
          onClick={fecharJanela}
        >
          <div
            className="reveal w-full max-w-3xl rounded-sm border border-gold/30 bg-card p-5 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id={`clipe-${arquivo}`} className="pr-8 font-display text-2xl italic text-gold">
              {titulo}
            </h3>
            <p className="mt-1 text-base text-cream/70">
              Uma pequena cena de cinema romântico · 6 segundos · 720p
            </p>
            <video
              aria-label={`Vídeo: ${titulo}`}
              src={url}
              poster={poster}
              controls
              autoPlay
              playsInline
              preload="none"
              className="mt-4 aspect-video w-full rounded-sm bg-bosque-deep"
              onError={() => setErro(true)}
            />
            {erro && (
              <p role="alert" className="mt-3 text-cream">
                Não foi possível reproduzir aqui. Você pode baixar o clipe para assistir.
              </p>
            )}
            <div className="mt-5 flex flex-wrap justify-between gap-3">
              <Button asChild variant="vintage" size="pill">
                <a href={url} download={arquivo} aria-label={`Baixar clipe: ${titulo} (na janela)`}>
                  ⬇ Baixar clipe
                </a>
              </Button>
              <Button ref={fechar} variant="gold" size="pill" onClick={fecharJanela}>
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
