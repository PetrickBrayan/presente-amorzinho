import { PADRAO } from "./padrao";
import type { Conteudo } from "./modelo";

const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Junta um conteúdo parcial/antigo ao padrão: listas são substituídas, objetos (config, textos,
 * seções, segredo) são mesclados chave a chave, e chaves desconhecidas são ignoradas.
 */
export function mesclar(parcial: unknown): Conteudo {
  const base = structuredClone(PADRAO) as unknown as Record<string, unknown>;
  if (!ehObjeto(parcial)) return base as unknown as Conteudo;
  for (const chave of Object.keys(base)) {
    const valor = parcial[chave];
    if (valor === undefined) continue;
    const padrao = base[chave];
    if (Array.isArray(padrao)) {
      if (Array.isArray(valor)) base[chave] = valor;
    } else if (ehObjeto(padrao)) {
      if (ehObjeto(valor)) base[chave] = { ...padrao, ...valor };
    } else if (typeof valor === typeof padrao) {
      base[chave] = valor;
    }
  }
  return base as unknown as Conteudo;
}
