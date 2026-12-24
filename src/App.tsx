import { useCallback, useEffect, useRef, useState } from "react";

import { AbraQuando } from "@/components/presente/AbraQuando";
import { Abertura } from "@/components/presente/Abertura";
import { Album } from "@/components/presente/Album";
import { Capsulas } from "@/components/presente/Capsulas";
import { Carta } from "@/components/presente/Carta";
import { CliqueCoracoes } from "@/components/presente/CliqueCoracoes";
import { Compromisso } from "@/components/presente/Compromisso";
import { Contador } from "@/components/presente/Contador";
import { Final } from "@/components/presente/Final";
import { Intro } from "@/components/presente/Intro";
import { JogoMemoria } from "@/components/presente/JogoMemoria";
import { LinhaDoTempo } from "@/components/presente/LinhaDoTempo";
import { Mapa } from "@/components/presente/Mapa";
import { Motivos } from "@/components/presente/Motivos";
import { Particulas } from "@/components/presente/Particulas";
import { Pergunta } from "@/components/presente/Pergunta";
import { PinGate } from "@/components/presente/PinGate";
import { Playlist } from "@/components/presente/Playlist";
import { Quiz } from "@/components/presente/Quiz";
import { Regras } from "@/components/presente/Regras";
import { Reino } from "@/components/presente/Reino";
import { Resposta } from "@/components/presente/Resposta";
import { Segredo } from "@/components/presente/Segredo";
import { Cupons, Vales } from "@/components/presente/Vales";
import { Vampira } from "@/components/presente/Vampira";
import { MiniVitrola, Vitrola } from "@/components/presente/Vitrola";
import { CENA_DA_ANCORA } from "@/components/admin/estrutura";
import { useConteudo } from "@/lib/conteudoStore";
import { aplicarTema } from "@/lib/tema";
import { urlFaixa } from "@/lib/presente";

type Etapa = "pin" | "intro" | "historia";
type Cena = "pergunta" | "final" | "carta" | "compromisso";

export default function App({ preview = false }: { preview?: boolean }) {
  const { c, ativa, pronto } = useConteudo();
  const FAIXAS = c.faixas;
  const [etapa, setEtapa] = useState<Etapa>(preview ? "historia" : "pin");
  const [ligando, setLigando] = useState(preview);
  const [cena, setCena] = useState<Cena>("pergunta");
  const [respondeu, setRespondeu] = useState(false);
  const [burst, setBurst] = useState(0);
  const [flash, setFlash] = useState(0);
  const [segredo, setSegredo] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const querTocarRef = useRef(false);
  const [faixaBruta, setFaixa] = useState(0);
  const faixa = Math.min(faixaBruta, Math.max(0, FAIXAS.length - 1));
  const [tocando, setTocando] = useState(false);
  const [status, setStatus] = useState("Preparando música");

  const inicioRef = useRef<HTMLElement>(null);
  const cenaRef = useRef<HTMLElement>(null);

  // A história aparece junto com o fade da intro (crossfade), antes de a etapa mudar de vez.
  const visivel = etapa === "historia" || ligando;
  const mostrarAdmin = !preview && c.config.botaoAdmin !== false;

  const tocar = useCallback(async () => {
    try {
      await audioRef.current?.play();
    } catch {
      setStatus("Toque em tocar para ouvir");
    }
  }, []);

  const alternar = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      querTocarRef.current = true;
      void tocar();
    } else {
      querTocarRef.current = false;
      a.pause();
    }
  };

  const escolher = (i: number) => {
    querTocarRef.current = true;
    if (i === faixa) {
      void tocar();
      return;
    }
    setFaixa(i);
  };

  // Ao trocar de faixa, recarrega a fonte e, se a música estava tocando, continua tocando.
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.load();
    if (querTocarRef.current) void tocar();
  }, [faixa, tocar]);

  // Paleta de cores escolhida no admin
  useEffect(() => {
    aplicarTema(c.config.tema);
  }, [c.config.tema]);

  // Prévia dentro do admin: recebe "ir para tal seção" e abre a cena certa.
  useEffect(() => {
    if (!preview) return;
    const receber = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const d = e.data as { tipo?: string; ancora?: string } | null;
      if (d?.tipo !== "ir" || !d.ancora) return;
      const alvo = d.ancora;
      setCena(CENA_DA_ANCORA[alvo] ?? "pergunta");
      window.setTimeout(() => {
        document
          .getElementById(`secao-${alvo}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 700);
    };
    window.addEventListener("message", receber);
    return () => window.removeEventListener("message", receber);
  }, [preview]);

  const soltarCoracoes = useCallback((n: number) => setBurst((b) => b + n), []);
  const fecharSegredo = useCallback(() => setSegredo(false), []);

  const transicao = (n = 35) => {
    setFlash((f) => f + 1);
    setBurst((b) => b + n);
  };

  // Rola até a cena recém-aberta
  useEffect(() => {
    if (cena === "pergunta") return;
    const t = setTimeout(
      () => cenaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      300,
    );
    return () => clearTimeout(t);
  }, [cena]);

  // O play precisa acontecer dentro do clique: Safari/iOS bloqueiam áudio iniciado depois.
  const ligar = () => {
    querTocarRef.current = true;
    setLigando(true);
    void tocar();
    setTimeout(() => setEtapa("historia"), 1000);
  };

  // Espera o conteudo.json (no máximo 2,5 s) para não piscar com texto antigo.
  if (!pronto) return <main className="min-h-screen" aria-busy="true" />;

  const rever = () => {
    setRespondeu(false);
    setCena("pergunta");
    transicao(20);
    setTimeout(() => inicioRef.current?.scrollIntoView({ behavior: "smooth" }), 300);
  };

  return (
    <main
      className={
        visivel ? "relative min-h-screen overflow-x-hidden" : "relative h-[100svh] overflow-hidden"
      }
    >
      <audio
        ref={audioRef}
        preload="metadata"
        src={FAIXAS[faixa] ? urlFaixa(FAIXAS[faixa]) : undefined}
        onPlay={() => {
          setTocando(true);
          setStatus("Tocando agora");
        }}
        onPause={() => {
          setTocando(false);
          setStatus("Pronta para tocar");
        }}
        onWaiting={() => setStatus("Carregando música")}
        onCanPlay={() => !tocando && setStatus("Pronta para tocar")}
        onError={() => {
          setTocando(false);
          setStatus("Não consegui carregar essa música");
        }}
        onEnded={() => escolher((faixa + 1) % Math.max(1, FAIXAS.length))}
      />

      <div className="film-grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <Particulas ativo={visivel} burst={burst} />
      {flash > 0 && <div key={flash} className="scene-flash" aria-hidden="true" />}

      {etapa === "pin" && <PinGate onEntrar={() => setEtapa("intro")} />}
      {etapa === "pin" && mostrarAdmin && (
        <a
          href="#admin"
          className="fixed bottom-5 left-1/2 z-[75] inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-cream/20 bg-black/30 px-4 py-2 font-type text-[0.65rem] uppercase tracking-[0.25em] text-cream/50 backdrop-blur transition-colors hover:border-gold/60 hover:text-gold"
        >
          ⚙ Admin
        </a>
      )}
      {etapa === "intro" && <Intro onLigar={ligar} />}

      {etapa !== "pin" && (
        <div
          className={
            visivel
              ? "relative z-10 opacity-100 transition-opacity duration-1000"
              : "relative z-10 opacity-0"
          }
          inert={!visivel}
          aria-hidden={!visivel}
        >
          <div id="secao-abertura">
            <Abertura ref={inicioRef} />
          </div>
          <div id="secao-contador">
            <Contador />
          </div>
          <div id="secao-vitrola">
            <Vitrola
              faixa={faixa}
              tocando={tocando}
              status={status}
              onAlternar={alternar}
              onProxima={() => escolher((faixa + 1) % Math.max(1, FAIXAS.length))}
              onEscolher={escolher}
              audioRef={audioRef}
              onSegredo={() => {
                setSegredo(true);
                soltarCoracoes(40);
              }}
            />
          </div>
          {ativa("timeline") && (
            <div id="secao-timeline">
              <LinhaDoTempo />
            </div>
          )}
          {ativa("album") && (
            <div id="secao-album">
              <Album onCoracoes={soltarCoracoes} />
            </div>
          )}
          {ativa("mapa") && (
            <div id="secao-mapa">
              <Mapa onCoracoes={soltarCoracoes} />
            </div>
          )}
          {ativa("playlist") && (
            <div id="secao-playlist">
              <Playlist faixaAtual={faixa} tocando={tocando} onTocar={escolher} />
            </div>
          )}
          {ativa("motivos") && (
            <div id="secao-motivos">
              <Motivos onCoracoes={soltarCoracoes} />
            </div>
          )}
          {ativa("reino") && (
            <div id="secao-reino">
              <Reino onCoracoes={soltarCoracoes} />
            </div>
          )}
          {ativa("vampira") && (
            <div id="secao-vampira">
              <Vampira onCoracoes={soltarCoracoes} />
            </div>
          )}

          {(cena === "pergunta" || cena === "final") && (
            <div id="secao-pergunta">
              <Pergunta
                respondeu={respondeu}
                onSim={() => {
                  setRespondeu(true);
                  setCena("final");
                  transicao(45);
                }}
              />
            </div>
          )}
          {cena === "final" && (
            <div id="secao-final">
              <Final
                ref={cenaRef}
                onAbrirCarta={() => {
                  setCena("carta");
                  transicao(30);
                }}
                onRever={rever}
              />
            </div>
          )}
          {cena === "carta" && (
            <div id="secao-carta">
              <Carta
                ref={cenaRef}
                onVoltar={rever}
                onCompromisso={() => {
                  setCena("compromisso");
                  transicao(35);
                }}
              />
            </div>
          )}
          {cena === "compromisso" && (
            <div id="secao-compromisso">
              <Compromisso
                ref={cenaRef}
                onVoltar={() => {
                  setCena("carta");
                  transicao(10);
                }}
                onAssinar={() => transicao(25)}
              />
            </div>
          )}
          {cena === "compromisso" && (
            <>
              <div className="mx-auto max-w-xl px-6 pt-12 text-center">
                <p className="eyebrow">Ainda tem mais</p>
                <p className="mt-4 font-display text-2xl italic text-cream">
                  Eu deixei mais algumas surpresinhas guardadas aqui dentro...
                </p>
              </div>
              {ativa("regras") && (
                <div id="secao-regras">
                  <Regras onCoracoes={soltarCoracoes} />
                </div>
              )}
              {ativa("quiz") && (
                <div id="secao-quiz">
                  <Quiz onCoracoes={soltarCoracoes} />
                </div>
              )}
              {ativa("abraQuando") && (
                <div id="secao-abraQuando">
                  <AbraQuando onCoracoes={soltarCoracoes} />
                </div>
              )}
              {ativa("capsulas") && (
                <div id="secao-capsulas">
                  <Capsulas onCoracoes={soltarCoracoes} />
                </div>
              )}
              {ativa("vales") && (
                <div id="secao-vales">
                  <Vales onCoracoes={soltarCoracoes} />
                </div>
              )}
              {ativa("cupons") && (
                <div id="secao-cupons">
                  <Cupons onCoracoes={soltarCoracoes} />
                </div>
              )}
              {ativa("memoria") && (
                <div id="secao-memoria">
                  <JogoMemoria onVitoria={() => soltarCoracoes(60)} />
                </div>
              )}
              <div id="secao-resposta">
                <Resposta />
              </div>
            </>
          )}

          <footer className="px-6 pb-16 pt-10 text-center">
            <div className="mx-auto mb-6 h-px w-16 bg-gold/30" />
            <p className="font-script text-3xl text-gold/80">feito especialmente para você ♡</p>
            {mostrarAdmin && (
              <a
                href="#admin"
                className="mt-10 inline-flex items-center gap-2 rounded-full border border-cream/20 px-4 py-2 font-type text-[0.65rem] uppercase tracking-[0.25em] text-cream/45 transition-colors hover:border-gold/60 hover:text-gold"
              >
                ⚙ Admin
              </a>
            )}
          </footer>
        </div>
      )}

      <CliqueCoracoes ativo={visivel} />
      <Segredo aberto={segredo} onFechar={fecharSegredo} />
      {visivel && <MiniVitrola tocando={tocando} onAlternar={alternar} />}
    </main>
  );
}
