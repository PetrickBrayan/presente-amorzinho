import type { SecaoId } from "@/lib/modelo";

import type { ChaveLista } from "./esquema";

/** Cada item do menu do estúdio = uma parte do presente (com tudo que se edita nela). */
export type SecaoAdmin = {
  id: string;
  rotulo: string;
  icone: string;
  grupo: string;
  descricao: string;
  /** id do elemento no site, para a prévia rolar até lá (sem o prefixo "secao-") */
  ancora?: string;
  /** chave do liga/desliga da seção, se houver */
  visibilidade?: SecaoId;
  /** grupos de textos curtos (TEXTOS_DEF) editados aqui */
  textos?: string[];
  listas?: ChaveLista[];
  /** campos de configuração (config.*) mostrados em "Opções da seção" */
  opcoes?: string[];
  /** mostra o editor da mensagem secreta */
  segredo?: boolean;
};

export const GRUPOS_MENU = ["Início", "A pergunta", "Depois do “sim”"] as const;

export const SECOES_ADMIN: SecaoAdmin[] = [
  {
    id: "entrada",
    rotulo: "Entrada",
    icone: "🔐",
    grupo: "Início",
    descricao:
      "Tela da senha e a intro com a vitrola. A senha e a data ficam em “Dados e aparência”.",
    textos: ["Entrada"],
  },
  {
    id: "abertura",
    rotulo: "Abertura",
    icone: "✨",
    grupo: "Início",
    descricao: "A primeira tela: título, frase, foto e os parágrafos de abertura.",
    ancora: "abertura",
    textos: ["Abertura"],
    listas: ["abertura"],
  },
  {
    id: "vitrola",
    rotulo: "Vitrola e músicas",
    icone: "💿",
    grupo: "Início",
    descricao: "As músicas que tocam na vitrola e a mensagem secreta dos 7 toques no disco.",
    ancora: "vitrola",
    listas: ["faixas"],
    segredo: true,
  },
  {
    id: "timeline",
    rotulo: "Linha do tempo",
    icone: "🕰️",
    grupo: "Início",
    descricao: "Os momentos marcantes da história de vocês.",
    ancora: "timeline",
    visibilidade: "timeline",
    listas: ["marcos"],
  },
  {
    id: "album",
    rotulo: "Álbum de polaroids",
    icone: "📸",
    grupo: "Início",
    descricao: "Fotos que viram polaroids: ela toca para virar e ler o verso.",
    ancora: "album",
    visibilidade: "album",
    textos: ["Álbum"],
    listas: ["fotos"],
  },
  {
    id: "mapa",
    rotulo: "Mapa do tesouro",
    icone: "🗺️",
    grupo: "Início",
    descricao: "Os lugares de vocês marcados num mapa, cada um com uma história.",
    ancora: "mapa",
    visibilidade: "mapa",
    textos: ["Mapa"],
    listas: ["lugares"],
  },
  {
    id: "playlist",
    rotulo: "Playlist com histórias",
    icone: "🎧",
    grupo: "Início",
    descricao: "Cada música com o motivo de ser de vocês.",
    ancora: "playlist",
    visibilidade: "playlist",
    textos: ["Playlist"],
    listas: ["musicas"],
  },
  {
    id: "motivos",
    rotulo: "Motivos para amar",
    icone: "💗",
    grupo: "Início",
    descricao: "Um botão sorteia um motivo por vez.",
    ancora: "motivos",
    visibilidade: "motivos",
    listas: ["motivos"],
  },
  {
    id: "reino",
    rotulo: "Reino Encantado",
    icone: "🏰",
    grupo: "Início",
    descricao: "A atração em 5 cenas, com clipe de vídeo. Use {nome} para o nome da princesa.",
    ancora: "reino",
    visibilidade: "reino",
    listas: ["historia"],
    opcoes: ["estiloReino", "mostrarClipes"],
  },
  {
    id: "vampira",
    rotulo: "Noite eterna",
    icone: "🦇",
    grupo: "Início",
    descricao: "A seção gótica com morcegos, pacto de sangue e diário.",
    ancora: "vampira",
    visibilidade: "vampira",
    textos: ["Vampira"],
    listas: ["paginasDiario"],
    opcoes: ["estiloVampira", "mostrarClipes"],
  },

  {
    id: "pergunta",
    rotulo: "A pergunta",
    icone: "💍",
    grupo: "A pergunta",
    descricao: "A grande pergunta e as frases do botão “Não” que foge.",
    ancora: "pergunta",
    textos: ["A pergunta"],
    listas: ["mensagensNao"],
  },
  {
    id: "final",
    rotulo: "Resposta “sim”",
    icone: "🎉",
    grupo: "A pergunta",
    descricao: "A tela que aparece depois do “sim”.",
    ancora: "final",
    textos: ["Final"],
  },
  {
    id: "carta",
    rotulo: "Carta",
    icone: "💌",
    grupo: "A pergunta",
    descricao: "A carta principal, parágrafo por parágrafo.",
    ancora: "carta",
    textos: ["Carta"],
    listas: ["carta"],
  },
  {
    id: "compromisso",
    rotulo: "Carta de compromisso",
    icone: "📜",
    grupo: "A pergunta",
    descricao: "O documento que ela assina. Dá para salvar em PDF.",
    ancora: "compromisso",
    textos: ["Compromisso"],
    listas: ["compromissoAbertura", "clausulas", "compromissoFecho", "juramentos"],
  },

  {
    id: "regras",
    rotulo: "Regras do namoro",
    icone: "⚖️",
    grupo: "Depois do “sim”",
    descricao: "Ela toca em cada regra para concordar.",
    ancora: "regras",
    visibilidade: "regras",
    listas: ["regras"],
  },
  {
    id: "quiz",
    rotulo: "Quiz do casal",
    icone: "🎯",
    grupo: "Depois do “sim”",
    descricao: "Perguntas sobre vocês, com placar e resultado.",
    ancora: "quiz",
    visibilidade: "quiz",
    textos: ["Quiz"],
    listas: ["perguntas", "resultados"],
  },
  {
    id: "abraQuando",
    rotulo: "Abra quando...",
    icone: "✉️",
    grupo: "Depois do “sim”",
    descricao: "Cartinhas para cada momento.",
    ancora: "abraQuando",
    visibilidade: "abraQuando",
    listas: ["envelopes"],
  },
  {
    id: "capsulas",
    rotulo: "Cápsula do tempo",
    icone: "⏳",
    grupo: "Depois do “sim”",
    descricao: "Cartas trancadas até uma data.",
    ancora: "capsulas",
    visibilidade: "capsulas",
    textos: ["Cápsula do tempo"],
    listas: ["capsulas"],
  },
  {
    id: "vales",
    rotulo: "Vales",
    icone: "🎁",
    grupo: "Depois do “sim”",
    descricao: "Vales que ela resgata uma vez.",
    ancora: "vales",
    visibilidade: "vales",
    listas: ["vales"],
  },
  {
    id: "cupons",
    rotulo: "Cupons de reclamação",
    icone: "🎟️",
    grupo: "Depois do “sim”",
    descricao: "A versão divertida dos vales.",
    ancora: "cupons",
    visibilidade: "cupons",
    textos: ["Cupons"],
    listas: ["cupons"],
  },
  {
    id: "memoria",
    rotulo: "Jogo da memória",
    icone: "🃏",
    grupo: "Depois do “sim”",
    descricao: "Um jogo de pares. Aqui você só liga ou desliga.",
    ancora: "memoria",
    visibilidade: "memoria",
  },
];

export const secaoAdminPorId = (id: string) => SECOES_ADMIN.find((s) => s.id === id);

/** Em qual "cena" do site cada âncora aparece (a prévia precisa abrir a cena certa). */
export const CENA_DA_ANCORA: Record<string, "pergunta" | "final" | "carta" | "compromisso"> = {
  pergunta: "pergunta",
  final: "final",
  carta: "carta",
  compromisso: "compromisso",
  regras: "compromisso",
  quiz: "compromisso",
  abraQuando: "compromisso",
  capsulas: "compromisso",
  vales: "compromisso",
  cupons: "compromisso",
  memoria: "compromisso",
  resposta: "compromisso",
};
