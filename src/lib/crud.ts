import { novoId, type Item } from "./modelo";

/** Operações puras de CRUD sobre listas (sempre devolvem uma lista nova). */
export const adicionar = <T extends Item>(lista: readonly T[], item: T): T[] => [...lista, item];

export const remover = <T extends Item>(lista: readonly T[], id: string): T[] =>
  lista.filter((x) => x.id !== id);

export const atualizar = <T extends Item>(
  lista: readonly T[],
  id: string,
  parte: Partial<T>,
): T[] => lista.map((x) => (x.id === id ? { ...x, ...parte } : x));

export function mover<T extends Item>(lista: readonly T[], id: string, direcao: -1 | 1): T[] {
  const i = lista.findIndex((x) => x.id === id);
  const j = i + direcao;
  if (i < 0 || j < 0 || j >= lista.length) return [...lista];
  const nova = [...lista];
  [nova[i], nova[j]] = [nova[j]!, nova[i]!];
  return nova;
}

export const duplicar = <T extends Item>(lista: readonly T[], id: string): T[] => {
  const i = lista.findIndex((x) => x.id === id);
  if (i < 0) return [...lista];
  const nova = [...lista];
  nova.splice(i + 1, 0, { ...lista[i]!, id: novoId() });
  return nova;
};
