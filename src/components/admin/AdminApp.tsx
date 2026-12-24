import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { SESSAO_ADMIN_KEY } from "@/lib/admin";
import { useConteudo } from "@/lib/conteudoStore";
import type { Conteudo } from "@/lib/modelo";
import { cn } from "@/lib/utils";

import { analisarSecao, type Estado } from "./analise";
import { GeralView } from "./GeralView";
import { Gate } from "./Gate";
import { Painel } from "./Painel";
import { Previa } from "./Previa";
import { PublicarView } from "./PublicarView";
import { SecaoView } from "./SecaoView";
import { GRUPOS_MENU, SECOES_ADMIN, secaoAdminPorId } from "./estrutura";
import { Botao, Selo } from "./ui";

const lerSessao = () => {
  try {
    return window.sessionStorage.getItem(SESSAO_ADMIN_KEY) === "1";
  } catch {
    return false;
  }
};

const COR_ESTADO: Record<Estado, string> = {
  pronta: "bg-[#2f7d5b]",
  livre: "bg-[#2a5a8a]",
  parcial: "bg-[#c9891f]",
  modelo: "bg-[#c9891f]",
  vazia: "bg-[#b3263e]",
  oculta: "bg-[#c9bfce]",
};

const hora = (d: Date) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export function AdminApp() {
  const [autorizado, setAutorizado] = useState(lerSessao);
  if (!autorizado) return <Gate onEntrar={() => setAutorizado(true)} />;
  return <Estudio onSair={() => setAutorizado(false)} />;
}

function Estudio({ onSair }: { onSair: () => void }) {
  const { c, temRascunho, salvarRascunho } = useConteudo();
  const [visao, setVisao] = useState("painel");
  const [busca, setBusca] = useState("");
  const [menuAberto, setMenuAberto] = useState(false);
  const [previaAberta, setPreviaAberta] = useState(false);
  const [ancora, setAncora] = useState<string | null>("abertura");
  const [gatilho, setGatilho] = useState(0);
  const [aviso, setAviso] = useState("");
  const [salvoEm, setSalvoEm] = useState<Date | null>(null);
  const [alertaMemoria, setAlertaMemoria] = useState(false);
  const [versaoHistorico, setVersaoHistorico] = useState(0);
  const principal = useRef<HTMLElement>(null);

  /* ---------- histórico (desfazer / refazer) ---------- */
  const passado = useRef<Conteudo[]>([]);
  const futuro = useRef<Conteudo[]>([]);
  const ultimaEdicao = useRef(0);
  const atual = useRef(c);
  atual.current = c;

  const avisar = useCallback((msg: string) => {
    setAviso(msg);
    window.setTimeout(() => setAviso((a) => (a === msg ? "" : a)), 3200);
  }, []);

  const gravar = useCallback(
    (novo: Conteudo) => {
      setAlertaMemoria(!salvarRascunho(novo));
      setSalvoEm(new Date());
    },
    [salvarRascunho],
  );

  const editar = useCallback(
    (novo: Conteudo) => {
      const agora = Date.now();
      if (agora - ultimaEdicao.current > 900) {
        passado.current = [...passado.current.slice(-59), atual.current];
        futuro.current = [];
        setVersaoHistorico((v) => v + 1);
      }
      ultimaEdicao.current = agora;
      gravar(novo);
    },
    [gravar],
  );

  const desfazer = useCallback(() => {
    const anterior = passado.current.pop();
    if (!anterior) return;
    futuro.current.push(atual.current);
    ultimaEdicao.current = 0;
    gravar(anterior);
    setVersaoHistorico((v) => v + 1);
  }, [gravar]);

  const refazer = useCallback(() => {
    const proximo = futuro.current.pop();
    if (!proximo) return;
    passado.current.push(atual.current);
    ultimaEdicao.current = 0;
    gravar(proximo);
    setVersaoHistorico((v) => v + 1);
  }, [gravar]);

  useEffect(() => {
    const aoTecla = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
      const alvo = e.target as HTMLElement | null;
      if (alvo && /^(INPUT|TEXTAREA)$/.test(alvo.tagName)) return; // deixa o desfazer nativo do campo
      e.preventDefault();
      if (e.shiftKey) refazer();
      else desfazer();
    };
    window.addEventListener("keydown", aoTecla);
    return () => window.removeEventListener("keydown", aoTecla);
  }, [desfazer, refazer]);

  /* ---------- navegação ---------- */
  const secao = secaoAdminPorId(visao);

  const ir = useCallback((id: string) => {
    setVisao(id);
    setMenuAberto(false);
    const s = secaoAdminPorId(id);
    if (s?.ancora) {
      setAncora(s.ancora);
      setGatilho((g) => g + 1);
    }
    principal.current?.scrollTo?.({ top: 0 });
  }, []);

  const focar = useCallback(() => setGatilho((g) => g + 1), []);

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return SECOES_ADMIN.filter((s) => !q || `${s.rotulo} ${s.descricao}`.toLowerCase().includes(q));
  }, [busca]);

  const sair = () => {
    try {
      window.sessionStorage.removeItem(SESSAO_ADMIN_KEY);
    } catch {
      /* ignora */
    }
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    onSair();
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };

  const itemMenu = (id: string, icone: string, rotulo: string, extra?: React.ReactNode) => (
    <button
      key={id}
      type="button"
      onClick={() => ir(id)}
      aria-current={visao === id ? "page" : undefined}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[14.5px] transition",
        visao === id
          ? "bg-[#8a2342] font-semibold text-white shadow-sm"
          : "text-[#3b3243] hover:bg-[#f3ece3]",
      )}
    >
      <span className="w-6 text-center text-[17px]">{icone}</span>
      <span className="min-w-0 flex-1 truncate">{rotulo}</span>
      {extra}
    </button>
  );

  const menu = (
    <nav aria-label="Seções do presente" className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-4 pb-3 pt-4">
        <label htmlFor="busca-secao" className="sr-only">
          Buscar seção
        </label>
        <input
          id="busca-secao"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar seção..."
          className="h-10 w-full rounded-xl border border-[#e2d8cb] bg-white px-3.5 text-[14px] outline-none placeholder:text-[#b3a8b8] focus:border-[#8a2342]"
        />
      </div>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 pb-6">
        {!busca && (
          <div className="space-y-1">
            {itemMenu("painel", "🏠", "Visão geral")}
            {itemMenu("geral", "🎨", "Dados e aparência")}
          </div>
        )}
        {GRUPOS_MENU.map((g) => {
          const itens = filtradas.filter((s) => s.grupo === g);
          if (!itens.length) return null;
          return (
            <div key={g}>
              <p className="px-3 pb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#a0949f]">
                {g}
              </p>
              <div className="space-y-0.5">
                {itens.map((s) => {
                  const st = analisarSecao(c, s);
                  return itemMenu(
                    s.id,
                    s.icone,
                    s.rotulo,
                    <span
                      title={st.estado}
                      className={cn(
                        "h-2.5 w-2.5 shrink-0 rounded-full ring-2",
                        COR_ESTADO[st.estado],
                        visao === s.id ? "ring-white/40" : "ring-white",
                      )}
                    />,
                  );
                })}
              </div>
            </div>
          );
        })}
        {busca && filtradas.length === 0 && (
          <p className="px-3 text-[14px] text-[#8c8193]">Nenhuma seção encontrada.</p>
        )}
        {!busca && (
          <div className="space-y-1 border-t border-[#ece3d8] pt-4">
            {itemMenu(
              "publicar",
              "🚀",
              "Publicar e compartilhar",
              temRascunho ? <span className="h-2.5 w-2.5 rounded-full bg-[#c9891f]" /> : null,
            )}
          </div>
        )}
      </div>
    </nav>
  );

  return (
    <div className="fixed inset-0 flex flex-col bg-[#f6f1ea] font-sans text-[15px] text-[#2a2230]">
      {/* barra superior */}
      <header className="z-20 flex h-14 shrink-0 items-center gap-2 border-b border-[#e4d9cc] bg-white px-3 sm:gap-3 sm:px-5">
        <Botao
          variante="fantasma"
          tamanho="sm"
          className="lg:hidden"
          aria-label="Abrir menu"
          onClick={() => setMenuAberto(true)}
        >
          ☰
        </Botao>
        <button type="button" onClick={() => ir("painel")} className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#8a2342] to-[#5a1429] text-[15px] text-[#f3d98b]">
            ♡
          </span>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block font-display text-[17px] italic">Studio do Presente</span>
            <span className="block text-[11px] uppercase tracking-[0.18em] text-[#a0949f]">
              Painel de personalização
            </span>
          </span>
        </button>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <span className="hidden items-center md:flex" aria-live="polite">
            {temRascunho ? (
              <Selo tom="ambar">
                ● Mudanças não publicadas{salvoEm ? ` · salvo ${hora(salvoEm)}` : ""}
              </Selo>
            ) : (
              <Selo tom="verde">✓ Tudo publicado</Selo>
            )}
          </span>
          <span className="hidden sm:flex">
            <Botao
              variante="fantasma"
              tamanho="sm"
              aria-label="Desfazer"
              title="Desfazer (Ctrl+Z)"
              disabled={passado.current.length === 0 || versaoHistorico < 0}
              onClick={desfazer}
            >
              ↶
            </Botao>
            <Botao
              variante="fantasma"
              tamanho="sm"
              aria-label="Refazer"
              title="Refazer (Ctrl+Shift+Z)"
              disabled={futuro.current.length === 0}
              onClick={refazer}
            >
              ↷
            </Botao>
          </span>
          <Botao tamanho="sm" className="xl:hidden" onClick={() => setPreviaAberta(true)}>
            👁 Prévia
          </Botao>
          <Botao
            tamanho="sm"
            className="hidden sm:inline-flex"
            onClick={() => window.open(window.location.pathname, "_blank", "noopener")}
          >
            Abrir presente ↗
          </Botao>
          <Botao variante="primario" tamanho="sm" onClick={() => ir("publicar")}>
            Publicar
          </Botao>
          <Botao variante="fantasma" tamanho="sm" onClick={sair}>
            Sair
          </Botao>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {/* menu lateral (desktop) */}
        <aside className="hidden w-[268px] shrink-0 flex-col border-r border-[#e4d9cc] bg-[#fffdfa] lg:flex">
          {menu}
        </aside>

        {/* menu como gaveta (celular/tablet) */}
        {menuAberto && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div className="flex w-[292px] max-w-[86vw] flex-col bg-[#fffdfa] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#ece3d8] px-4 py-3">
                <span className="font-display text-lg italic">Menu</span>
                <Botao
                  variante="fantasma"
                  tamanho="sm"
                  onClick={() => setMenuAberto(false)}
                  aria-label="Fechar menu"
                >
                  ✕
                </Botao>
              </div>
              {menu}
            </div>
            <button
              type="button"
              aria-label="Fechar menu"
              className="flex-1 bg-black/40"
              onClick={() => setMenuAberto(false)}
            />
          </div>
        )}

        {/* conteúdo */}
        <main ref={principal} className="min-w-0 flex-1 overflow-y-auto">
          {alertaMemoria && (
            <p
              role="alert"
              className="mx-5 mt-5 rounded-xl bg-[#fbefd6] px-4 py-3 text-[13.5px] text-[#8a5a0c] sm:mx-8"
            >
              O navegador ficou sem espaço para guardar o rascunho (muitas fotos). Publique agora
              para não perder as mudanças.
            </p>
          )}
          {visao === "painel" && (
            <Painel
              c={c}
              temMudancas={temRascunho}
              onIr={ir}
              onAlternar={(id, ligado) => {
                const s = secaoAdminPorId(id);
                if (s?.visibilidade)
                  editar({ ...c, secoes: { ...c.secoes, [s.visibilidade]: ligado } });
              }}
            />
          )}
          {visao === "geral" && <GeralView c={c} editar={editar} avisar={avisar} />}
          {visao === "publicar" && <PublicarView avisar={avisar} />}
          {secao && (
            <SecaoView
              key={secao.id}
              secao={secao}
              c={c}
              editar={editar}
              onFoco={focar}
              onVerNaPrevia={() => {
                focar();
                setPreviaAberta(true);
              }}
            />
          )}
        </main>

        {/* prévia ao vivo */}
        <aside
          aria-label="Prévia ao vivo"
          className={cn(
            "flex-col border-l border-[#e4d9cc] bg-white",
            previaAberta ? "fixed inset-0 z-40 flex" : "hidden",
            "xl:static xl:z-auto xl:flex xl:w-[440px] xl:shrink-0",
          )}
        >
          <Previa
            conteudo={c}
            ancora={ancora}
            gatilho={gatilho}
            onFechar={() => setPreviaAberta(false)}
          />
        </aside>
      </div>

      {aviso && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#2a2230] px-5 py-2.5 text-[14px] text-white shadow-xl"
        >
          {aviso}
        </div>
      )}
    </div>
  );
}
