import { useState, type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { ALT_VAMPIRA, CLIPE_VAMPIRA, FOTO_VAMPIRA } from "@/lib/midias";
import { reduzMovimento } from "@/lib/movimento";
import { lerJSON, salvarJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { Clipe } from "./Clipe";
import { Diario } from "./vampira/Diario";
import { criarRajada, Enxame, type Rajada } from "./vampira/Morcego";
import { Pacto } from "./vampira/Pacto";

export const PACTO_KEY = "pacto_selado";

function Vela({ className }: { className?: string }) {
  return (
    <span className={`vela ${className ?? "relative block"}`} aria-hidden="true">
      <i className="chama" />
      <b className="cera" />
    </span>
  );
}

function Casarao() {
  const janela = (x: number, y: number, atraso: number) => (
    <rect
      key={`${x}-${y}`}
      x={x}
      y={y}
      width={5}
      height={9}
      rx={2}
      fill="#ffb454"
      className="janela"
      style={{ animationDelay: `${atraso}s` }}
    />
  );
  return (
    <svg
      viewBox="0 0 400 140"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-44 w-full"
      aria-hidden="true"
    >
      {/* árvore sem folhas */}
      <g stroke="#050105" strokeWidth={3} fill="none" strokeLinecap="round">
        <path d="M44 140 V84 M44 100 L24 82 L14 64 M44 94 L62 76 L70 56 M44 110 L28 100 M24 82 L26 66 M62 76 L78 74" />
      </g>
      {/* casarão */}
      <g fill="#070207">
        <rect x={100} y={74} width={200} height={66} />
        <path d="M100 74 L124 52 L148 74 Z" />
        <path d="M252 74 L276 52 L300 74 Z" />
        <rect x={160} y={40} width={80} height={100} />
        <path d="M152 40 L200 4 L248 40 Z" />
        <rect x={198} y={-6} width={4} height={14} />
        <rect x={110} y={56} width={8} height={22} />
        <rect x={282} y={56} width={8} height={22} />
        <rect x={176} y={24} width={48} height={4} />
      </g>
      {[
        janela(112, 86, 0),
        janela(128, 86, 1.2),
        janela(266, 86, 0.6),
        janela(282, 86, 2),
        janela(172, 56, 0.3),
        janela(196, 50, 1.6),
        janela(220, 56, 0.9),
        janela(172, 100, 2.2),
        janela(222, 100, 0.4),
      ]}
      <path
        d="M190 140 V116 a10 10 0 0 1 20 0 V140 Z"
        fill="#ffb454"
        opacity={0.85}
        className="janela"
      />
      {/* grade */}
      <g stroke="#050105" strokeWidth={1.6}>
        {Array.from({ length: 28 }, (_, i) => (
          <path key={i} d={`M${i * 15 - 6} 140 V122 l2 -6 l2 6`} fill="none" />
        ))}
        <path d="M0 126 H400" />
      </g>
      <rect x={0} y={136} width={400} height={4} fill="#050105" />
    </svg>
  );
}

export function Vampira({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c, t } = useConteudo();
  const foto = c.config.estiloVampira !== "ilustrado";
  const [rajada, setRajada] = useState<Rajada[]>([]);
  const [transformou, setTransformou] = useState(0);
  const [flash, setFlash] = useState(0);
  const [selado, setSelado] = useState<boolean>(() => lerJSON<boolean>(PACTO_KEY, false));
  const [contador, setContador] = useState(0);

  const transformar = () => {
    const reduzido = reduzMovimento();
    if (!reduzido) {
      setRajada((r) => [...r, ...criarRajada(contador)].slice(-36));
      setContador((n) => n + 12);
      setFlash((f) => f + 1);
    }
    setTransformou((n) => n + 1);
    onCoracoes?.(18);
  };

  const selar = () => {
    setSelado(true);
    salvarJSON(PACTO_KEY, true);
    onCoracoes?.(70);
  };

  return (
    <section
      className={cn(
        "vampira relative isolate overflow-hidden px-4 pt-24 sm:px-6",
        foto ? "pb-24" : "pb-52",
      )}
    >
      {foto && (
        <>
          <img
            src={FOTO_VAMPIRA}
            alt={ALT_VAMPIRA}
            width={1536}
            height={1024}
            loading="lazy"
            className="absolute inset-0 z-0 h-full w-full object-cover object-[60%_center]"
          />
          <div className="vampire-shade absolute inset-0 z-0" aria-hidden="true" />
        </>
      )}
      <div className="nevoa nevoa-a" aria-hidden="true" />
      <div className="nevoa nevoa-b" aria-hidden="true" />
      {!foto && <div className="lua-sangue" aria-hidden="true" />}
      <Enxame rajada={rajada} onFim={(id) => setRajada((r) => r.filter((b) => b.id !== id))} />
      {flash > 0 && <div key={flash} className="flash-sangue" aria-hidden="true" />}

      <div className="relative z-[3]">
        <header className="mx-auto max-w-2xl text-center">
          {!foto && <Vela className="relative mx-auto mb-5 block" />}
          <p className="eyebrow !text-[#e6b8bf]">{t("vampira.eyebrow")}</p>
          <div className="relative mt-5 inline-block">
            <h2 className="sangue-texto font-script text-6xl leading-tight sm:text-8xl">
              {t("vampira.titulo")}
            </h2>
            <span className="gotas" aria-hidden="true">
              {[8, 22, 37, 52, 66, 81].map((left, i) => (
                <i
                  key={left}
                  style={
                    {
                      left: `${left}%`,
                      "--h": `${14 + (i % 3) * 8}px`,
                      "--d": `${4 + (i % 4)}s`,
                      animationDelay: `${i * 0.9}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </span>
          </div>
          <p className="mt-8 text-xl leading-relaxed text-[#e6b8bf]/85">{t("vampira.intro")}</p>
        </header>

        {/* transformação */}
        <div className="mx-auto mt-12 max-w-xl text-center">
          <Button variant="bordo" size="pill" className="botao-sangue" onClick={transformar}>
            {t("vampira.morcegosBotao")}
          </Button>
          {transformou > 0 && (
            <p
              key={transformou}
              className="reveal mt-6 font-display text-2xl italic text-[#f3ead7]"
              aria-live="polite"
            >
              {t("vampira.morcegosResposta")}
            </p>
          )}
          {c.config.mostrarClipes !== false && (
            <Clipe
              titulo="Minha vampira: clipe"
              url={CLIPE_VAMPIRA.url}
              poster={FOTO_VAMPIRA}
              arquivo={CLIPE_VAMPIRA.arquivo}
            />
          )}
        </div>

        {/* pacto */}
        <div className="mx-auto mt-20 max-w-md text-center">
          <h3 className="font-display text-3xl italic text-[#e6b8bf]">
            {t("vampira.pactoTitulo")}
          </h3>
          <p className="mx-auto mt-3 max-w-xs text-lg text-[#e6b8bf]/75">
            {selado ? t("vampira.pactoSelado") : t("vampira.pactoTexto")}
          </p>
          <div className="mt-8">
            <Pacto selado={selado} onSelar={selar} />
          </div>
        </div>

        {/* diário */}
        <div className="mt-20">
          <Diario />
        </div>
      </div>

      {!foto && (
        <>
          <Vela className="absolute bottom-48 left-[8%] z-[3] hidden sm:block" />
          <Vela className="absolute bottom-48 right-[8%] z-[3] hidden sm:block" />
          <Casarao />
        </>
      )}
    </section>
  );
}
