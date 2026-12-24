import type { Conteudo } from "@/lib/modelo";
import { PADRAO, TEXTOS_DEF } from "@/lib/padrao";

import type { ChaveLista } from "./esquema";
import type { SecaoAdmin } from "./estrutura";

export type Estado = "oculta" | "vazia" | "modelo" | "parcial" | "pronta" | "livre";

export type Status = {
  estado: Estado;
  /** itens + textos da seção */
  total: number;
  /** quantos ainda são o texto do modelo */
  modelo: number;
  /** itens das listas */
  itens: number;
};

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** O item ainda é idêntico ao do modelo original? */
export function ehModelo(chave: ChaveLista, item: { id: string }): boolean {
  const padrao = (PADRAO[chave] as { id: string }[]).find((p) => p.id === item.id);
  return !!padrao && igual(padrao, item);
}

export function analisarSecao(c: Conteudo, s: SecaoAdmin): Status {
  const oculta = s.visibilidade ? c.secoes[s.visibilidade] === false : false;

  let total = 0;
  let modelo = 0;
  let itens = 0;

  for (const chave of s.listas ?? []) {
    const lista = c[chave] as { id: string }[];
    itens += lista.length;
    total += lista.length;
    modelo += lista.filter((i) => ehModelo(chave, i)).length;
  }
  for (const grupo of s.textos ?? []) {
    for (const [chave, g] of TEXTOS_DEF.map((d) => [d[0], d[1]] as const)) {
      if (g !== grupo) continue;
      total += 1;
      if ((c.textos[chave] ?? PADRAO.textos[chave]) === PADRAO.textos[chave]) modelo += 1;
    }
  }
  if (s.segredo) {
    total += 1;
    if (igual(c.segredo, PADRAO.segredo)) modelo += 1;
  }

  let estado: Estado;
  if (oculta) estado = "oculta";
  else if (total === 0) estado = "livre";
  else if (itens === 0 && (s.listas?.length ?? 0) > 0 && (s.textos?.length ?? 0) === 0)
    estado = "vazia";
  else if (modelo === 0) estado = "pronta";
  else if (modelo >= total) estado = "modelo";
  else estado = "parcial";

  return { estado, total, modelo, itens };
}

/** 0–100: quanto do presente já foi personalizado (seções ocultas ou sem o que editar não contam). */
export function progressoGeral(c: Conteudo, secoes: SecaoAdmin[]): number {
  let soma = 0;
  let n = 0;
  for (const s of secoes) {
    const st = analisarSecao(c, s);
    if (st.estado === "oculta" || st.estado === "livre") continue;
    n += 1;
    if (st.estado === "pronta") soma += 1;
    else if (st.estado === "parcial") soma += 1 - st.modelo / st.total;
  }
  return n === 0 ? 100 : Math.round((soma / n) * 100);
}

export const ROTULO_ESTADO: Record<Estado, string> = {
  oculta: "Oculta",
  vazia: "Vazia",
  modelo: "Texto do modelo",
  parcial: "Em andamento",
  pronta: "Personalizada",
  livre: "Pronta",
};

/** Resumo do que mudou entre dois conteúdos (para a tela de publicar). */
export function resumirMudancas(novo: Conteudo, antigo: Conteudo, titulos: Record<string, string>) {
  const linhas: { rotulo: string; detalhe: string }[] = [];
  for (const chave of Object.keys(titulos)) {
    const a = (antigo as unknown as Record<string, { id: string }[]>)[chave] ?? [];
    const b = (novo as unknown as Record<string, { id: string }[]>)[chave] ?? [];
    const idsA = new Map(a.map((x) => [x.id, x]));
    const idsB = new Map(b.map((x) => [x.id, x]));
    const adicionados = b.filter((x) => !idsA.has(x.id)).length;
    const removidos = a.filter((x) => !idsB.has(x.id)).length;
    const alterados = b.filter((x) => idsA.has(x.id) && !igual(idsA.get(x.id), x)).length;
    const ordem =
      adicionados === 0 &&
      removidos === 0 &&
      alterados === 0 &&
      !igual(
        a.map((x) => x.id),
        b.map((x) => x.id),
      );
    const partes = [
      adicionados ? `${adicionados} novo${adicionados > 1 ? "s" : ""}` : "",
      alterados ? `${alterados} editado${alterados > 1 ? "s" : ""}` : "",
      removidos ? `${removidos} removido${removidos > 1 ? "s" : ""}` : "",
      ordem ? "ordem alterada" : "",
    ].filter(Boolean);
    if (partes.length) linhas.push({ rotulo: titulos[chave]!, detalhe: partes.join(", ") });
  }
  const textosMudados = Object.keys(novo.textos).filter(
    (k) => novo.textos[k] !== antigo.textos[k],
  ).length;
  if (textosMudados)
    linhas.push({
      rotulo: "Textos curtos",
      detalhe: `${textosMudados} alterado${textosMudados > 1 ? "s" : ""}`,
    });
  const cfg = Object.keys(novo.config).filter(
    (k) =>
      !igual(
        (novo.config as unknown as Record<string, unknown>)[k],
        (antigo.config as unknown as Record<string, unknown>)[k],
      ),
  ).length;
  if (cfg)
    linhas.push({ rotulo: "Dados e aparência", detalhe: `${cfg} alterado${cfg > 1 ? "s" : ""}` });
  const sec = Object.keys(novo.secoes).filter(
    (k) =>
      (novo.secoes as Record<string, boolean>)[k] !== (antigo.secoes as Record<string, boolean>)[k],
  ).length;
  if (sec) linhas.push({ rotulo: "Seções ligadas/desligadas", detalhe: `${sec}` });
  if (!igual(novo.segredo, antigo.segredo))
    linhas.push({ rotulo: "Mensagem secreta", detalhe: "alterada" });
  return linhas;
}
