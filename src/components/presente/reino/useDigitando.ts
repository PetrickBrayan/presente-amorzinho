import { useCallback, useEffect, useRef, useState } from "react";

import { reduzMovimento } from "@/lib/movimento";

/**
 * Efeito de máquina de escrever. Se o texto só cresceu (ex.: a cena ganhou uma frase extra),
 * continua de onde parou em vez de reescrever tudo.
 */
export function useDigitando(texto: string, msPorLetra = 18) {
  const [n, setN] = useState(() => (reduzMovimento() ? texto.length : 0));
  const anterior = useRef(texto);

  useEffect(() => {
    const cresceu = texto.startsWith(anterior.current);
    anterior.current = texto;
    if (reduzMovimento()) {
      setN(texto.length);
      return;
    }
    if (!cresceu) setN(0);
    const iv = window.setInterval(() => {
      setN((v) => {
        if (v >= texto.length) {
          window.clearInterval(iv);
          return v;
        }
        return v + 1;
      });
    }, msPorLetra);
    return () => window.clearInterval(iv);
  }, [texto, msPorLetra]);

  const pular = useCallback(() => setN(texto.length), [texto]);

  return { visivel: texto.slice(0, n), pronto: n >= texto.length, pular };
}
