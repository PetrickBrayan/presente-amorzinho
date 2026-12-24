import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { RASCUNHO_KEY } from "./admin";
import { mesclar } from "./mesclar";
import type { Conteudo, SecaoId } from "./modelo";
import { PADRAO } from "./padrao";
import { lerJSON, removerChave, salvarJSON } from "./storage";

type Ctx = {
  /** Conteúdo em uso: rascunho (se houver, só no navegador de quem editou) ou o publicado. */
  c: Conteudo;
  publicado: Conteudo;
  temRascunho: boolean;
  pronto: boolean;
  /** Texto curto editável pela chave (cai no padrão se não existir). */
  t: (chave: string) => string;
  /** A seção está ligada? */
  ativa: (id: SecaoId) => boolean;
  salvarRascunho: (c: Conteudo) => boolean;
  descartarRascunho: () => void;
  aposPublicar: (c: Conteudo) => void;
};

const textoPadrao = (chave: string) => PADRAO.textos[chave] ?? "";

const CtxPadrao: Ctx = {
  c: PADRAO,
  publicado: PADRAO,
  temRascunho: false,
  pronto: true,
  t: textoPadrao,
  ativa: (id) => PADRAO.secoes[id] !== false,
  salvarRascunho: () => true,
  descartarRascunho: () => {},
  aposPublicar: () => {},
};

const ConteudoCtx = createContext<Ctx>(CtxPadrao);

// eslint-disable-next-line react-refresh/only-export-components
export const useConteudo = () => useContext(ConteudoCtx);

export function ConteudoProvider({
  children,
  buscar = true,
  inicial,
  preview = false,
}: {
  children: ReactNode;
  /** Busca o conteudo.json publicado (desligue nos testes). */
  buscar?: boolean;
  /** Conteúdo publicado inicial (testes). */
  inicial?: Conteudo;
  /** Modo prévia (dentro do iframe do admin): recebe o conteúdo ao vivo por postMessage. */
  preview?: boolean;
}) {
  const [publicado, setPublicado] = useState<Conteudo>(inicial ?? PADRAO);
  const [rascunho, setRascunho] = useState<Conteudo | null>(() => {
    const salvo = lerJSON<unknown>(RASCUNHO_KEY, null);
    return salvo ? mesclar(salvo) : null;
  });
  const [pronto, setPronto] = useState(!buscar);
  const [aoVivo, setAoVivo] = useState<Conteudo | null>(null);

  useEffect(() => {
    if (!preview) return;
    const receber = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const d = e.data as { tipo?: string; c?: unknown } | null;
      if (d?.tipo === "conteudo" && d.c) setAoVivo(mesclar(d.c));
    };
    window.addEventListener("message", receber);
    window.parent.postMessage({ tipo: "pronto" }, window.location.origin);
    return () => window.removeEventListener("message", receber);
  }, [preview]);

  useEffect(() => {
    if (!buscar) return;
    let vivo = true;
    const ctrl = new AbortController();
    const limite = window.setTimeout(() => ctrl.abort(), 2500);
    fetch(`${import.meta.env.BASE_URL}conteudo.json?t=${Date.now()}`, {
      cache: "no-store",
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!vivo || !json) return;
        const novo = mesclar(json);
        setPublicado(novo);
        // se o rascunho já virou o que está publicado, ele não é mais necessário
        setRascunho((r) => {
          if (r && JSON.stringify(r) === JSON.stringify(novo)) {
            removerChave(RASCUNHO_KEY);
            return null;
          }
          return r;
        });
      })
      .catch(() => {
        /* sem conteudo.json: fica o padrão */
      })
      .finally(() => {
        window.clearTimeout(limite);
        if (vivo) setPronto(true);
      });
    return () => {
      vivo = false;
      ctrl.abort();
      window.clearTimeout(limite);
    };
  }, [buscar]);

  const c = aoVivo ?? rascunho ?? publicado;
  const diferente = useMemo(
    () => rascunho !== null && JSON.stringify(rascunho) !== JSON.stringify(publicado),
    [rascunho, publicado],
  );

  const salvarRascunho = useCallback((novo: Conteudo) => {
    setRascunho(novo);
    return salvarJSON(RASCUNHO_KEY, novo);
  }, []);

  const descartarRascunho = useCallback(() => {
    setRascunho(null);
    removerChave(RASCUNHO_KEY);
  }, []);

  // Depois de publicar, o site leva 1–2 min para atualizar. Até lá, quem editou continua vendo
  // o conteúdo novo (o rascunho some sozinho quando o publicado alcançar).
  const aposPublicar = useCallback((novo: Conteudo) => {
    setPublicado(novo);
    setRascunho(novo);
    salvarJSON(RASCUNHO_KEY, novo);
  }, []);

  const valor = useMemo<Ctx>(
    () => ({
      c,
      publicado,
      temRascunho: diferente,
      pronto,
      t: (chave) => c.textos[chave] ?? textoPadrao(chave),
      ativa: (id) => c.secoes[id] !== false,
      salvarRascunho,
      descartarRascunho,
      aposPublicar,
    }),
    [c, publicado, diferente, pronto, salvarRascunho, descartarRascunho, aposPublicar],
  );

  return <ConteudoCtx.Provider value={valor}>{children}</ConteudoCtx.Provider>;
}
