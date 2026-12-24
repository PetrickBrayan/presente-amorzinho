import type { Conteudo } from "./modelo";

/** Campos que nunca entram na troca de texto (identificadores, caminhos, datas, números...). */
const IGNORAR = new Set([
  "id",
  "src",
  "arquivo",
  "pin",
  "whatsapp",
  "dataInicio",
  "data",
  "correta",
  "para",
  "faixaId",
  "link",
  "fotoPrincipal",
  "tema",
  "versao",
  "emoji",
]);

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type Opcoes = { diferenciarCaixa?: boolean };

function percorrer(
  valor: unknown,
  re: RegExp,
  para: string | null,
): { valor: unknown; total: number } {
  if (typeof valor === "string") {
    const m = valor.match(re);
    return {
      valor: para === null ? valor : valor.replace(re, () => para),
      total: m ? m.length : 0,
    };
  }
  if (Array.isArray(valor)) {
    let total = 0;
    const lista = valor.map((v) => {
      const r = percorrer(v, re, para);
      total += r.total;
      return r.valor;
    });
    return { valor: lista, total };
  }
  if (valor && typeof valor === "object") {
    let total = 0;
    const obj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(valor)) {
      if (IGNORAR.has(k)) {
        obj[k] = v;
        continue;
      }
      const r = percorrer(v, re, para);
      total += r.total;
      obj[k] = r.valor;
    }
    return { valor: obj, total };
  }
  return { valor, total: 0 };
}

const criarRegex = (de: string, o: Opcoes) =>
  new RegExp(escapar(de), o.diferenciarCaixa ? "g" : "gi");

/** Quantas vezes o texto aparece nos conteúdos editáveis. */
export function contarOcorrencias(c: Conteudo, de: string, o: Opcoes = {}): number {
  if (!de) return 0;
  return percorrer(c, criarRegex(de, o), null).total;
}

/** Troca um texto em todo o conteúdo (textos, parágrafos, cartas, perguntas...). */
export function substituirTudo(c: Conteudo, de: string, para: string, o: Opcoes = {}) {
  if (!de) return { novo: c, total: 0 };
  const r = percorrer(c, criarRegex(de, o), para);
  return { novo: r.valor as Conteudo, total: r.total };
}
