/** localStorage com proteção: modo privado/bloqueio de cookies não pode quebrar o presente. */
export function lerJSON<T>(chave: string, padrao: T): T {
  try {
    const bruto = window.localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : padrao;
  } catch {
    return padrao;
  }
}

/** Retorna false se não coube (ou se o armazenamento está bloqueado). */
export function salvarJSON(chave: string, valor: unknown): boolean {
  try {
    window.localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

export function removerChave(chave: string): void {
  try {
    window.localStorage.removeItem(chave);
  } catch {
    /* ignora */
  }
}
