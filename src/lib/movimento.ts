/** True se a pessoa pediu menos animação. Seguro em ambientes sem matchMedia (testes). */
export function reduzMovimento(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
