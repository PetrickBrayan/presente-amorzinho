/*
 * Modelo de conteúdo do presente. TUDO que aparece no site e pode ser editado pelo painel
 * admin vive aqui. O que não existir no JSON publicado cai nos valores padrão (padrao.ts).
 */
import type { Para } from "./conteudo";

export type Item = { id: string };

export type Paragrafo = Item & { texto: string; destaque?: boolean };
export type Linha = Item & { texto: string };

export type Config = {
  whatsapp: string;
  pin: string;
  /** AAAA-MM-DD */
  dataInicio: string;
  apelido: string;
  mensagemResposta: string;
  mensagemAcordo: string;
  /** Caminho da foto principal (relativo ao site) */
  fotoPrincipal: string;
  /** Id da paleta de cores (ver lib/tema.ts) */
  tema: string;
  /** Mostra o botão "Admin" no rodapé do site */
  botaoAdmin: boolean;
  /** Cenas do Reino Encantado: "foto" (cinema) ou "ilustrado" (desenhos, com escolha da cor do vestido) */
  estiloReino: "foto" | "ilustrado";
  /** Seção da vampira: "foto" (fundo fotográfico) ou "ilustrado" (lua, casarão e velas desenhados) */
  estiloVampira: "foto" | "ilustrado";
  /** Mostra os clipes de vídeo do Reino Encantado e da vampira */
  mostrarClipes: boolean;
};

export type Marco = Item & { data: string; titulo: string; texto: string };
export type Envelope = Item & { quando: string; emoji: string; titulo: string; carta: string };
export type Vale = Item & { emoji: string; titulo: string; descricao: string };
export type CenaHistoria = Item & { titulo: string; texto: string; extra: string };
export type Regra = Item & { texto: string; para: Para };
export type Clausula = Item & { titulo: string; textos: string; lista: string };
export type Faixa = Item & { nome: string; descricao: string; arquivo: string };
export type Pergunta = Item & {
  pergunta: string;
  a: string;
  b: string;
  c: string;
  d: string;
  correta: "a" | "b" | "c" | "d";
  explicacao: string;
};
export type ResultadoQuiz = Item & { minimo: number; titulo: string; texto: string };
export type Capsula = Item & { emoji: string; titulo: string; data: string; carta: string };
export type Lugar = Item & {
  emoji: string;
  nome: string;
  data: string;
  historia: string;
  x: number;
  y: number;
};
export type Musica = Item & {
  titulo: string;
  artista: string;
  historia: string;
  /** id de uma Faixa que toca na vitrola ("" = nenhuma) */
  faixaId: string;
  link: string;
};
export type Foto = Item & { src: string; legenda: string; data: string; verso: string };
export type PaginaDiario = Item & { data: string; texto: string };
export type Segredo = { titulo: string; texto: string; assinatura: string };

export type SecaoId =
  | "timeline"
  | "album"
  | "mapa"
  | "playlist"
  | "motivos"
  | "reino"
  | "vampira"
  | "regras"
  | "quiz"
  | "abraQuando"
  | "capsulas"
  | "vales"
  | "cupons"
  | "memoria";

export type Conteudo = {
  versao: number;
  config: Config;
  textos: Record<string, string>;
  secoes: Record<SecaoId, boolean>;
  abertura: Paragrafo[];
  carta: Paragrafo[];
  compromissoAbertura: Paragrafo[];
  clausulas: Clausula[];
  compromissoFecho: Paragrafo[];
  juramentos: Linha[];
  mensagensNao: Linha[];
  marcos: Marco[];
  motivos: Linha[];
  historia: CenaHistoria[];
  regras: Regra[];
  envelopes: Envelope[];
  vales: Vale[];
  cupons: Vale[];
  faixas: Faixa[];
  perguntas: Pergunta[];
  resultados: ResultadoQuiz[];
  capsulas: Capsula[];
  lugares: Lugar[];
  musicas: Musica[];
  fotos: Foto[];
  paginasDiario: PaginaDiario[];
  segredo: Segredo;
};

export const VERSAO_CONTEUDO = 1;

export const novoId = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

/** "AAAA-MM-DD" → Date local à meia-noite (inválida → null). */
export function lerData(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "2025-09-05" → "05/09/2025" */
export function formatarDataBR(iso: string): string {
  const d = lerData(iso);
  if (!d) return iso;
  return d.toLocaleDateString("pt-BR");
}

/** Resolve o caminho de uma imagem/arquivo: data:, http(s) ficam como estão; o resto é relativo ao site. */
export function urlDoSite(caminho: string, base: string = import.meta.env.BASE_URL): string {
  if (/^(data:|https?:|blob:)/.test(caminho)) return caminho;
  return base + caminho.replace(/^\.?\//, "");
}
