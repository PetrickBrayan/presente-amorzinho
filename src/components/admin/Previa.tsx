import { useEffect, useRef, useState } from "react";

import type { Conteudo } from "@/lib/modelo";
import { cn } from "@/lib/utils";

import { Botao } from "./ui";

type Dispositivo = "celular" | "tablet" | "computador";

const MEDIDAS: Record<Dispositivo, { w: number; h: number; rotulo: string; icone: string }> = {
  celular: { w: 390, h: 844, rotulo: "Celular", icone: "📱" },
  tablet: { w: 768, h: 1024, rotulo: "Tablet", icone: "📲" },
  computador: { w: 1280, h: 800, rotulo: "Computador", icone: "🖥️" },
};

/** Prévia ao vivo: o próprio site dentro de um iframe, recebendo o conteúdo a cada edição. */
export function Previa({
  conteudo,
  ancora,
  gatilho = 0,
  onFechar,
}: {
  conteudo: Conteudo;
  ancora: string | null;
  /** muda para forçar a prévia a rolar de novo até a mesma seção */
  gatilho?: number;
  onFechar?: () => void;
}) {
  const [dispositivo, setDispositivo] = useState<Dispositivo>("celular");
  const [pronto, setPronto] = useState(false);
  const [versao, setVersao] = useState(0);
  const [escala, setEscala] = useState(0.7);
  const quadro = useRef<HTMLIFrameElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const { w, h } = MEDIDAS[dispositivo];

  const enviar = (msg: unknown) =>
    quadro.current?.contentWindow?.postMessage(msg, window.location.origin);

  // o site avisa que carregou
  useEffect(() => {
    const receber = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (
        (e.data as { tipo?: string } | null)?.tipo === "pronto" &&
        e.source === quadro.current?.contentWindow
      ) {
        setPronto(true);
      }
    };
    window.addEventListener("message", receber);
    return () => window.removeEventListener("message", receber);
  }, []);

  // conteúdo ao vivo (com um respiro para não enviar a cada tecla)
  useEffect(() => {
    if (!pronto) return;
    const t = window.setTimeout(() => enviar({ tipo: "conteudo", c: conteudo }), 120);
    return () => window.clearTimeout(t);
  }, [conteudo, pronto]);

  // rolar até a seção em edição
  useEffect(() => {
    if (!pronto || !ancora) return;
    const t = window.setTimeout(() => enviar({ tipo: "ir", ancora }), 250);
    return () => window.clearTimeout(t);
  }, [ancora, gatilho, pronto, versao]);

  // encaixar o aparelho no espaço disponível
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const calcular = () => {
      const cw = el.clientWidth - 32;
      const ch = el.clientHeight - 32;
      if (cw <= 0 || ch <= 0) return;
      setEscala(Math.max(0.2, Math.min(cw / (w + 24), ch / (h + 24), 1)));
    };
    calcular();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(calcular);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h]);

  const src = `${window.location.pathname}?preview=1`;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-2 border-b border-[#e4d9cc] bg-white px-4 py-3">
        <span className="flex items-center gap-2 text-[13.5px] font-semibold text-[#2a2230]">
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              pronto ? "animate-pulse bg-[#2f7d5b]" : "bg-[#c9a24a]",
            )}
          />
          Prévia ao vivo
        </span>
        <div className="ml-auto flex items-center gap-1">
          {(Object.keys(MEDIDAS) as Dispositivo[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDispositivo(d)}
              aria-label={MEDIDAS[d].rotulo}
              aria-pressed={dispositivo === d}
              title={MEDIDAS[d].rotulo}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-lg text-[15px] transition",
                dispositivo === d ? "bg-[#8a2342] text-white" : "text-[#6b5f73] hover:bg-[#f3ede4]",
              )}
            >
              {MEDIDAS[d].icone}
            </button>
          ))}
          <Botao
            tamanho="sm"
            variante="fantasma"
            aria-label="Recarregar a prévia"
            onClick={() => {
              setPronto(false);
              setVersao((v) => v + 1);
            }}
          >
            ↻
          </Botao>
          {onFechar && (
            <Botao tamanho="sm" variante="secundario" onClick={onFechar} className="xl:hidden">
              Fechar
            </Botao>
          )}
        </div>
      </div>

      <div
        ref={area}
        className="relative grid min-h-0 flex-1 place-items-center overflow-hidden bg-[#e9e0d4] p-4"
      >
        <div style={{ width: (w + 24) * escala, height: (h + 24) * escala }} className="relative">
          <div
            style={{
              width: w + 24,
              height: h + 24,
              transform: `scale(${escala})`,
              transformOrigin: "top left",
            }}
            className={cn(
              "absolute left-0 top-0 overflow-hidden bg-black shadow-[0_24px_60px_rgba(40,20,30,0.35)]",
              dispositivo === "celular"
                ? "rounded-[44px] p-3"
                : dispositivo === "tablet"
                  ? "rounded-[32px] p-3"
                  : "rounded-2xl p-3",
            )}
          >
            <iframe
              key={versao}
              ref={quadro}
              src={src}
              title="Prévia do presente"
              style={{ width: w, height: h }}
              className={cn(
                "block border-0 bg-[#10261f]",
                dispositivo === "celular"
                  ? "rounded-[32px]"
                  : dispositivo === "tablet"
                    ? "rounded-[22px]"
                    : "rounded-lg",
              )}
            />
          </div>
        </div>
        {!pronto && (
          <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-4 py-1.5 text-[12.5px] text-[#6b5f73] shadow">
            Carregando a prévia...
          </p>
        )}
      </div>
    </div>
  );
}
