/*
 * ✏️  TEXTOS EDITÁVEIS DO PRESENTE
 *
 * Tudo que aparece nas seções novas está aqui. É só trocar os textos por
 * lembranças e piadas internas de vocês: quanto mais pessoal, melhor.
 * Pode adicionar ou remover itens das listas à vontade.
 */

export type Marco = { data: string; titulo: string; texto: string };

/** Linha do tempo. Inclua aqui os momentos que só vocês dois conhecem (primeiro encontro, viagem...). */
export const MARCOS: Marco[] = [
  {
    data: "05/09/2025",
    titulo: "O começo",
    texto:
      "O dia em que a nossa história começou. Eu ainda não sabia, mas a minha vida estava prestes a ficar bem melhor.",
  },
  {
    data: "03/10/2026",
    titulo: "A carta de compromisso",
    texto:
      "Foi quando eu escrevi, com toda a sinceridade que eu tinha, a vontade de fazer da nossa história uma vida inteira.",
  },
  {
    data: "Hoje",
    titulo: "Este presente",
    texto: "Cada detalhe daqui foi pensado em você. E eu ainda estou só começando.",
  },
  {
    data: "2027",
    titulo: "O ano que eu desejo",
    texto:
      "Não é uma cobrança, é um sonho. A data pode mudar, a vontade de ter você ao meu lado não.",
  },
];

/** "Motivos pelos quais eu te amo": o botão sorteia um de cada vez. */
export const MOTIVOS: string[] = [
  "Porque com você até um dia comum vira um dia bom.",
  "Porque eu fico mais calmo quando sei que você está por perto.",
  "Porque você faz eu querer ser uma pessoa melhor, sem nunca me cobrar isso.",
  "Porque eu consigo ser exatamente quem eu sou do seu lado.",
  "Porque o seu abraço é o meu lugar preferido no mundo.",
  "Porque eu já me peguei sorrindo sozinho só de lembrar de você.",
  "Porque você transforma coisa simples em lembrança boa.",
  "Porque, nos dias difíceis, lembrar de você já ajuda.",
  "Porque a gente se entende até quando ninguém mais entende.",
  "Porque eu imagino o meu futuro e você está em todas as cenas.",
  "Porque você é a primeira pessoa para quem eu quero contar as novidades.",
  "Porque, entre todas as escolhas possíveis, escolher você é a mais fácil.",
];

export type Envelope = { quando: string; emoji: string; titulo: string; carta: string };

/** "Abra quando...": cartinhas para ela guardar para os momentos certos. */
export const ENVELOPES: Envelope[] = [
  {
    quando: "Abra quando estiver com saudade",
    emoji: "💌",
    titulo: "Pertinho, mesmo de longe",
    carta:
      "Se a saudade apertou, respira fundo e lembra: eu também estou pensando em você agora. A distância do dia é só uma pausa na nossa história. Daqui a pouco a gente se vê, e eu vou te abraçar bem forte.",
  },
  {
    quando: "Abra quando o dia estiver difícil",
    emoji: "🌧️",
    titulo: "Somos nós contra o mundo",
    carta:
      "Eu sei que tem dia que parece pesado demais. Você não precisa dar conta de tudo sozinha. Eu estou do seu lado, para ouvir, para ficar em silêncio junto ou para fazer qualquer coisa que ajude. Isso também vai passar, e eu vou estar aqui quando passar.",
  },
  {
    quando: "Abra quando duvidar de si mesma",
    emoji: "✨",
    titulo: "Eu vejo o que você não vê",
    carta:
      "Se um dia você duvidar do quanto é incrível, volta aqui. Eu enxergo a sua força, o seu cuidado e a sua forma de fazer a vida de quem está perto ficar mais leve. Você é mais capaz do que imagina, e eu tenho orgulho de você.",
  },
  {
    quando: "Abra quando quiser sorrir",
    emoji: "🌹",
    titulo: "Uma lembrança para hoje",
    carta:
      "Lembra que a gente tem uma história que ainda nem terminou de ser escrita? Pensa em um momento nosso que te faz rir e deixa esse sorriso ficar. Depois me conta qual foi. Eu quero rir junto.",
  },
];

export type Vale = { id: string; emoji: string; titulo: string; descricao: string };

/** Vales para ela "resgatar". Cada resgate fica salvo no navegador dela. */
export const VALES: Vale[] = [
  {
    id: "abraco",
    emoji: "🤗",
    titulo: "Vale um abraço bem demorado",
    descricao: "Sem hora para acabar.",
  },
  {
    id: "jantar",
    emoji: "🍝",
    titulo: "Vale um jantar a dois",
    descricao: "Você escolhe o lugar.",
  },
  {
    id: "filme",
    emoji: "🎬",
    titulo: "Vale uma noite de filme",
    descricao: "Você escolhe o filme (sem reclamar).",
  },
  { id: "cafune", emoji: "💆", titulo: "Vale um cafuné", descricao: "O tempo que você quiser." },
  {
    id: "passeio",
    emoji: "🌴",
    titulo: "Vale um passeio só nosso",
    descricao: "Um lugar novo ou o nosso favorito.",
  },
  {
    id: "desejo",
    emoji: "🧞",
    titulo: "Vale um pedido surpresa",
    descricao: "Qualquer coisa razoável. E algumas não tão razoáveis.",
  },
];

export const SEGREDO = {
  titulo: "Você achou o segredo ♡",
  texto:
    "Ninguém disse que tinha um segredo escondido no disco, mas você foi atrás mesmo assim. É a sua cara: curiosa e sem deixar nada passar. Se você chegou até aqui, saiba que eu ficaria feliz de ser descoberto por você todos os dias.",
  assinatura: "com amor, seu amorzinho",
};

export const MENSAGEM_RESPOSTA =
  "Eu vi tudo, li tudo e assinei o nosso compromisso. Eu escolho você também ♡";

export const TEXTO_VALE = (titulo: string) =>
  `Resgatei o meu vale: "${titulo}" ♡ Quando você me cumpre?`;
