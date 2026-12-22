// Conteúdo e regras do presente. As músicas e a foto ficam na pasta public/ do próprio
// projeto (mesmo repositório), então o endereço é relativo ao site.
export const ASSETS_BASE: string = import.meta.env.BASE_URL;

export const PIN_CORRETO = "05092025";

/** Aceita a data com ou sem separadores (ex.: 05/09/2025). */
export function verificarPin(valor: string): boolean {
  return valor.replace(/\D/g, "") === PIN_CORRETO;
}

export type Faixa = { nome: string; descricao: string; arquivo: string };

export const FAIXAS: Faixa[] = [
  {
    nome: "Video Games",
    descricao: "porque algumas músicas parecem contar a nossa história.",
    arquivo: "Video Games.mp3",
  },
  {
    nome: "Young and Beautiful",
    descricao: "para lembrar que certas coisas vão muito além do tempo.",
    arquivo: "Young and Beautiful.mp3",
  },
  {
    nome: "Say Yes To Heaven",
    descricao: "porque algumas respostas a gente já sabe de cor.",
    arquivo: "Yes To Heaven.mp3",
  },
  {
    nome: "Salvatore",
    descricao: "para deixar essa pequena história ainda mais especial.",
    arquivo: "Salvatore.mp3",
  },
];

export const urlFaixa = (f: Faixa) => ASSETS_BASE + encodeURIComponent(f.arquivo);
export const FOTO_URL = ASSETS_BASE + "foto.jpg";

export const MENSAGENS_NAO = [
  "Tem certeza?",
  "Esse botão não parece muito convencido...",
  "Acho que você clicou errado.",
  "Tenta o outro. Ele parece mais simpático.",
  "Você realmente achou que eu ia deixar?",
  "Então vou ter que esconder esse botão.",
];

export const ASSINATURA_KEY = "compromisso_assinatura";

/**
 * localStorage pode lançar exceção (modo privado do Safari, cookies bloqueados,
 * armazenamento cheio). Nesses casos o presente continua funcionando, só não
 * lembra da assinatura.
 */
export function lerAssinatura(): string | null {
  try {
    return window.localStorage.getItem(ASSINATURA_KEY);
  } catch {
    return null;
  }
}

export function salvarAssinatura(nome: string): void {
  try {
    window.localStorage.setItem(ASSINATURA_KEY, nome);
  } catch {
    /* sem armazenamento: ignora */
  }
}

/** Dia em que a nossa história começou (05/09/2025). Mês em JS começa em 0. */
export const DATA_INICIO = new Date(2025, 8, 5, 0, 0, 0);

/**
 * Seu WhatsApp com DDI + DDD + número, só dígitos (ex.: "5521999999999").
 * Preenchendo, os botões "Avisar" abrem uma conversa com você já com a mensagem pronta.
 * Deixando vazio, o botão apenas copia a mensagem para ela colar onde quiser.
 */
export const WHATSAPP = "";

export function linkWhatsApp(texto: string, numero: string = WHATSAPP): string | null {
  const n = numero.replace(/\D/g, "");
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
}
