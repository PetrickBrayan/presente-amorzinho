import { useCallback, useEffect, useRef, useState } from "react";

import { AdminPanel } from "@/components/admin/AdminPanel";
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
import { useConteudo } from "@/lib/conteudoStore";
import { urlFaixa } from "@/lib/presente";

type Etapa = "pin" | "intro" | "historia";
type Cena = "pergunta" | "final" | "carta" | "compromisso";

export default function App() {
  const { c, ativa, pronto } = useConteudo();
  const FAIXAS = c.faixas;
  const [admin, setAdmin] = useState(() => window.location.hash === "#admin");
  const [etapa, setEtapa] = useState<Etapa>("pin");
  const [ligando, setLigando] = useState(false);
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

  useEffect(() => {
    const aoMudar = () => setAdmin(window.location.hash === "#admin");
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);

  // Com o admin aberto, pula senha e intro para ver o site ao vivo atrás do painel.
  useEffect(() => {
    if (admin) {
      setEtapa("historia");
      setLigando(true);
    }
  }, [admin]);

  const fecharAdmin = useCallback(() => {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setAdmin(false);
  }, []);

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
          <Abertura ref={inicioRef} />
          <Contador />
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
          {ativa("timeline") && <LinhaDoTempo />}
          {ativa("album") && <Album onCoracoes={soltarCoracoes} />}
          {ativa("mapa") && <Mapa onCoracoes={soltarCoracoes} />}
          {ativa("playlist") && (
            <Playlist faixaAtual={faixa} tocando={tocando} onTocar={escolher} />
          )}
          {ativa("motivos") && <Motivos onCoracoes={soltarCoracoes} />}
          {ativa("reino") && <Reino onCoracoes={soltarCoracoes} />}
          {ativa("vampira") && <Vampira onCoracoes={soltarCoracoes} />}

          {(cena === "pergunta" || cena === "final") && (
            <Pergunta
              respondeu={respondeu}
              onSim={() => {
                setRespondeu(true);
                setCena("final");
                transicao(45);
              }}
            />
          )}
          {cena === "final" && (
            <Final
              ref={cenaRef}
              onAbrirCarta={() => {
                setCena("carta");
                transicao(30);
              }}
              onRever={rever}
            />
          )}
          {cena === "carta" && (
            <Carta
              ref={cenaRef}
              onVoltar={rever}
              onCompromisso={() => {
                setCena("compromisso");
                transicao(35);
              }}
            />
          )}
          {cena === "compromisso" && (
            <Compromisso
              ref={cenaRef}
              onVoltar={() => {
                setCena("carta");
                transicao(10);
              }}
              onAssinar={() => transicao(25)}
            />
          )}
          {cena === "compromisso" && (
            <>
              <div className="mx-auto max-w-xl px-6 pt-12 text-center">
                <p className="eyebrow">Ainda tem mais</p>
                <p className="mt-4 font-display text-2xl italic text-cream">
                  Eu deixei mais algumas surpresinhas guardadas aqui dentro...
                </p>
              </div>
              {ativa("regras") && <Regras onCoracoes={soltarCoracoes} />}
              {ativa("quiz") && <Quiz onCoracoes={soltarCoracoes} />}
              {ativa("abraQuando") && <AbraQuando onCoracoes={soltarCoracoes} />}
              {ativa("capsulas") && <Capsulas onCoracoes={soltarCoracoes} />}
              {ativa("vales") && <Vales onCoracoes={soltarCoracoes} />}
              {ativa("cupons") && <Cupons onCoracoes={soltarCoracoes} />}
              {ativa("memoria") && <JogoMemoria onVitoria={() => soltarCoracoes(60)} />}
              <Resposta />
            </>
          )}

          <footer className="px-6 pb-16 pt-10 text-center">
            <div className="mx-auto mb-6 h-px w-16 bg-gold/30" />
            <p className="font-script text-3xl text-gold/80">feito especialmente para você ♡</p>
          </footer>
        </div>
      )}

      <CliqueCoracoes ativo={visivel} />
      <Segredo aberto={segredo} onFechar={fecharSegredo} />
      {visivel && <MiniVitrola tocando={tocando} onAlternar={alternar} />}
      {admin && <AdminPanel onFechar={fecharAdmin} />}
    </main>
  );
}
