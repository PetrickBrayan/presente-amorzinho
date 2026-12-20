import { NOME_PADRAO } from "./conteudo";

export const PERFIL_KEY = "reino_perfil";

export type Vestido = { nome: string; cor: string };

export const VESTIDOS: Vestido[] = [
  { nome: "Rosa", cor: "#e58aa8" },
  { nome: "Azul", cor: "#6fa8dc" },
  { nome: "Dourado", cor: "#e0b64d" },
  { nome: "Vinho", cor: "#a63252" },
  { nome: "Lilás", cor: "#9b7bd0" },
];

export type Perfil = { nome: string; vestido: number };

export const PERFIL_PADRAO: Perfil = { nome: "", vestido: 0 };

/** Nome a usar na história (cai no apelido padrão quando ficou em branco). */
export const nomeFinal = (nome: string, apelido: string = NOME_PADRAO) =>
  nome.trim().slice(0, 24) || apelido;

export const preencher = (texto: string, nome: string, apelido: string = NOME_PADRAO) =>
  texto.replaceAll("{nome}", nomeFinal(nome, apelido));

export const corDoVestido = (i: number) => (VESTIDOS[i] ?? VESTIDOS[0]!).cor;

export const TOTAL_VAGALUMES = 5;
export const TOTAL_PEDIDOS = 3;

/** Posições (em %) dos vagalumes na cena da floresta. */
export const VAGALUMES = [
  { x: 20, y: 52, d: 0 },
  { x: 72, y: 44, d: 0.8 },
  { x: 38, y: 68, d: 1.6 },
  { x: 80, y: 70, d: 0.4 },
  { x: 54, y: 33, d: 1.2 },
] as const;

/** Cenas, na ordem: 0 = ingresso, 1..5 = história. */
export const TOTAL_CENAS = 6;
