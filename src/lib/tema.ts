/** Paletas de cores do site. "classico" usa os valores originais do styles.css. */
export type Tema = {
  id: string;
  nome: string;
  descricao: string;
  /** Cores de amostra para o seletor do admin */
  amostra: [string, string, string];
  vars: Record<string, string>;
};

export const TEMAS: Tema[] = [
  {
    id: "classico",
    nome: "Clássico",
    descricao: "Verde-floresta, ouro e bordô.",
    amostra: ["#10261f", "#d9b872", "#7a2338"],
    vars: {},
  },
  {
    id: "meia-noite",
    nome: "Meia-noite",
    descricao: "Azul profundo com prata e ameixa.",
    amostra: ["#101a33", "#b9c7e6", "#6b2a63"],
    vars: {
      "--bosque": "oklch(0.3 0.06 265)",
      "--bosque-deep": "oklch(0.15 0.035 268)",
      "--petroleo": "oklch(0.38 0.08 250)",
      "--petroleo-deep": "oklch(0.22 0.05 255)",
      "--bordo": "oklch(0.42 0.14 330)",
      "--bordo-deep": "oklch(0.28 0.09 330)",
      "--gold": "oklch(0.84 0.05 250)",
      "--card": "oklch(0.19 0.04 268 / 0.7)",
      "--muted": "oklch(0.24 0.035 266)",
    },
  },
  {
    id: "rose",
    nome: "Rosé",
    descricao: "Vinho suave com ouro rosé.",
    amostra: ["#2c1420", "#e8b49a", "#a63a52"],
    vars: {
      "--bosque": "oklch(0.3 0.07 350)",
      "--bosque-deep": "oklch(0.16 0.04 352)",
      "--petroleo": "oklch(0.38 0.08 320)",
      "--petroleo-deep": "oklch(0.22 0.05 325)",
      "--bordo": "oklch(0.45 0.15 10)",
      "--bordo-deep": "oklch(0.3 0.1 8)",
      "--gold": "oklch(0.8 0.08 50)",
      "--card": "oklch(0.2 0.045 352 / 0.7)",
      "--muted": "oklch(0.25 0.04 350)",
    },
  },
  {
    id: "vinho",
    nome: "Vinho",
    descricao: "Carmim intenso e dourado antigo.",
    amostra: ["#2a0d14", "#d4a85a", "#8f1d33"],
    vars: {
      "--bosque": "oklch(0.3 0.09 15)",
      "--bosque-deep": "oklch(0.15 0.05 15)",
      "--petroleo": "oklch(0.35 0.07 330)",
      "--petroleo-deep": "oklch(0.2 0.05 330)",
      "--bordo": "oklch(0.5 0.17 20)",
      "--bordo-deep": "oklch(0.33 0.12 18)",
      "--gold": "oklch(0.78 0.1 85)",
      "--card": "oklch(0.2 0.05 15 / 0.7)",
      "--muted": "oklch(0.25 0.05 15)",
    },
  },
  {
    id: "oceano",
    nome: "Oceano",
    descricao: "Azul-petróleo com ouro claro.",
    amostra: ["#0d2a30", "#e6cf93", "#a3394b"],
    vars: {
      "--bosque": "oklch(0.32 0.06 205)",
      "--bosque-deep": "oklch(0.16 0.035 210)",
      "--petroleo": "oklch(0.4 0.07 195)",
      "--petroleo-deep": "oklch(0.23 0.045 200)",
      "--bordo": "oklch(0.44 0.14 15)",
      "--gold": "oklch(0.84 0.09 90)",
      "--card": "oklch(0.2 0.04 208 / 0.7)",
      "--muted": "oklch(0.25 0.035 206)",
    },
  },
];

export const temaPorId = (id: string): Tema => TEMAS.find((t) => t.id === id) ?? TEMAS[0]!;

const TODAS_AS_VARS = [...new Set(TEMAS.flatMap((t) => Object.keys(t.vars)))];

/** Aplica a paleta na raiz da página (remove as variáveis do tema anterior). */
export function aplicarTema(id: string, alvo: HTMLElement = document.documentElement) {
  for (const v of TODAS_AS_VARS) alvo.style.removeProperty(v);
  for (const [v, valor] of Object.entries(temaPorId(id).vars)) alvo.style.setProperty(v, valor);
}
