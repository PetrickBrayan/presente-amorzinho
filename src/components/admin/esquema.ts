import { PARA_ROTULO } from "@/lib/conteudo";
import { novoId, type Conteudo, type SecaoId } from "@/lib/modelo";

export type TipoCampo =
  "texto" | "longo" | "data" | "numero" | "emoji" | "selecao" | "foto" | "booleano";

export type Campo = {
  chave: string;
  rotulo: string;
  tipo: TipoCampo;
  opcoes?: { valor: string; rotulo: string }[];
  ajuda?: string;
};

export type ChaveLista = {
  [K in keyof Conteudo]: Conteudo[K] extends readonly unknown[] ? K : never;
}[keyof Conteudo];

export type ColecaoDef = {
  chave: ChaveLista;
  titulo: string;
  grupo: string;
  descricao: string;
  campos: Campo[];
  resumo: (item: Record<string, unknown>) => string;
  novo: () => Record<string, unknown>;
  /** Lista de tamanho fixo (a arte não muda): sem adicionar/remover. */
  fixa?: boolean;
  secao?: SecaoId;
};

const corta = (v: unknown, n = 60) => {
  const t = String(v ?? "")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > n ? t.slice(0, n) + "…" : t || "(vazio)";
};

const T = (chave: string, rotulo: string, ajuda?: string): Campo => ({
  chave,
  rotulo,
  tipo: "texto",
  ...(ajuda ? { ajuda } : {}),
});
const L = (chave: string, rotulo: string, ajuda?: string): Campo => ({
  chave,
  rotulo,
  tipo: "longo",
  ...(ajuda ? { ajuda } : {}),
});
const E = (chave: string, rotulo: string): Campo => ({ chave, rotulo, tipo: "emoji" });
const D = (chave: string, rotulo: string, ajuda?: string): Campo => ({
  chave,
  rotulo,
  tipo: "data",
  ...(ajuda ? { ajuda } : {}),
});

const paragrafos = (
  chave: ChaveLista,
  titulo: string,
  grupo: string,
  descricao: string,
): ColecaoDef => ({
  chave,
  titulo,
  grupo,
  descricao,
  campos: [
    L("texto", "Parágrafo"),
    { chave: "destaque", rotulo: "Mostrar em destaque (letra maior)", tipo: "booleano" },
  ],
  resumo: (i) => corta(i.texto),
  novo: () => ({ id: novoId(), texto: "", destaque: false }),
});

const linhas = (
  chave: ChaveLista,
  titulo: string,
  grupo: string,
  descricao: string,
): ColecaoDef => ({
  chave,
  titulo,
  grupo,
  descricao,
  campos: [T("texto", "Texto")],
  resumo: (i) => corta(i.texto),
  novo: () => ({ id: novoId(), texto: "" }),
});

export const COLECOES: ColecaoDef[] = [
  paragrafos(
    "abertura",
    "Abertura: parágrafos",
    "Textos longos",
    "Os parágrafos da primeira tela (depois do título).",
  ),
  paragrafos("carta", "Carta: parágrafos", "Textos longos", "A carta “Para minha futura esposa”."),
  paragrafos(
    "compromissoAbertura",
    "Compromisso: abertura",
    "Textos longos",
    "Os parágrafos antes das cláusulas. O primeiro ganha a letra grande.",
  ),
  {
    chave: "clausulas",
    titulo: "Compromisso: cláusulas",
    grupo: "Textos longos",
    descricao: "As cláusulas numeradas da carta de compromisso.",
    campos: [
      T("titulo", "Título", "Ex.: I — Da escolha"),
      L("textos", "Parágrafos", "Separe os parágrafos com uma linha em branco."),
      L("lista", "Lista com corações (opcional)", "Um item por linha."),
    ],
    resumo: (i) => corta(i.titulo),
    novo: () => ({ id: novoId(), titulo: "", textos: "", lista: "" }),
  },
  paragrafos(
    "compromissoFecho",
    "Compromisso: fechamento",
    "Textos longos",
    "Os parágrafos depois das cláusulas.",
  ),
  linhas(
    "juramentos",
    "Compromisso: frases finais",
    "Textos longos",
    "As frases em letra cursiva no fim (ex.: “Eu escolho você.”).",
  ),
  linhas(
    "mensagensNao",
    "Botão “Não”: mensagens",
    "Textos longos",
    "Cada vez que ela tenta clicar em “Não”, aparece uma frase, na ordem. Depois da última, o botão some.",
  ),

  {
    chave: "marcos",
    titulo: "Linha do tempo",
    grupo: "Nossa história",
    descricao: "Momentos da história de vocês.",
    secao: "timeline",
    campos: [
      T("data", "Data ou rótulo", "Ex.: 05/09/2025, Hoje, 2027"),
      T("titulo", "Título"),
      L("texto", "Texto"),
    ],
    resumo: (i) => `${corta(i.data, 14)} · ${corta(i.titulo, 36)}`,
    novo: () => ({ id: novoId(), data: "", titulo: "", texto: "" }),
  },
  {
    chave: "fotos",
    titulo: "Álbum de polaroids",
    grupo: "Nossa história",
    descricao:
      "Fotos do álbum. Envie do celular/computador: elas são reduzidas e publicadas junto.",
    secao: "album",
    campos: [
      { chave: "src", rotulo: "Foto", tipo: "foto" },
      T("legenda", "Legenda (na frente, em letra de mão)"),
      D("data", "Data da foto"),
      L("verso", "Texto atrás da foto", "Aparece quando ela vira a polaroid."),
    ],
    resumo: (i) => (i.legenda ? corta(i.legenda, 40) : "Foto sem legenda"),
    novo: () => ({ id: novoId(), src: "", legenda: "", data: "", verso: "" }),
  },
  {
    chave: "lugares",
    titulo: "Mapa do tesouro",
    grupo: "Nossa história",
    descricao: "Lugares de vocês. Toque no mapa pequeno para posicionar o marcador.",
    secao: "mapa",
    campos: [
      E("emoji", "Emoji do marcador"),
      T("nome", "Nome do lugar"),
      D("data", "Data (opcional)"),
      L("historia", "A história desse lugar"),
    ],
    resumo: (i) => `${i.emoji ?? ""} ${corta(i.nome, 40)}`,
    novo: () => ({ id: novoId(), emoji: "📍", nome: "", data: "", historia: "", x: 50, y: 50 }),
  },
  {
    chave: "musicas",
    titulo: "Playlist: histórias",
    grupo: "Nossa história",
    descricao: "Cada música com o motivo de ser de vocês.",
    secao: "playlist",
    campos: [
      T("titulo", "Música"),
      T("artista", "Artista"),
      L("historia", "Por que ela é de vocês"),
      { chave: "faixaId", rotulo: "Tocar na vitrola (opcional)", tipo: "selecao" },
      T("link", "Link para ouvir (opcional)", "Spotify, YouTube etc."),
    ],
    resumo: (i) => corta(i.titulo, 40),
    novo: () => ({ id: novoId(), titulo: "", artista: "", historia: "", faixaId: "", link: "" }),
  },
  {
    chave: "faixas",
    titulo: "Vitrola: músicas",
    grupo: "Nossa história",
    descricao:
      "As músicas que tocam na vitrola. O arquivo precisa estar em public/ (veja a aba Publicar).",
    campos: [
      T("nome", "Nome"),
      T("descricao", "Frase embaixo do nome"),
      T("arquivo", "Nome do arquivo .mp3", "Exatamente como está na pasta public/."),
    ],
    resumo: (i) => corta(i.nome, 40),
    novo: () => ({ id: novoId(), nome: "", descricao: "", arquivo: "" }),
  },
  {
    chave: "motivos",
    titulo: "Motivos pelos quais eu te amo",
    grupo: "Nossa história",
    descricao: "O botão sorteia um motivo por vez.",
    secao: "motivos",
    campos: [L("texto", "Motivo")],
    resumo: (i) => corta(i.texto),
    novo: () => ({ id: novoId(), texto: "" }),
  },
  {
    chave: "historia",
    titulo: "Reino Encantado: história",
    grupo: "Nossa história",
    descricao:
      "As 5 cenas ilustradas. Use {nome} para o nome da princesa. O texto “extra” aparece depois que ela cumpre a interação.",
    secao: "reino",
    fixa: true,
    campos: [
      T("titulo", "Título da cena"),
      L("texto", "Narração"),
      L("extra", "Frase extra (depois da interação)"),
    ],
    resumo: (i) => corta(i.titulo, 40),
    novo: () => ({ id: novoId(), titulo: "", texto: "", extra: "" }),
  },

  {
    chave: "regras",
    titulo: "Regras do namoro",
    grupo: "Depois do “sim”",
    descricao: "Ela toca em cada regra para concordar.",
    secao: "regras",
    campos: [
      L("texto", "Regra"),
      {
        chave: "para",
        rotulo: "Para quem",
        tipo: "selecao",
        opcoes: (Object.keys(PARA_ROTULO) as (keyof typeof PARA_ROTULO)[]).map((valor) => ({
          valor,
          rotulo: PARA_ROTULO[valor],
        })),
      },
    ],
    resumo: (i) => corta(i.texto),
    novo: () => ({ id: novoId(), texto: "", para: "dois" }),
  },
  {
    chave: "perguntas",
    titulo: "Quiz do casal: perguntas",
    grupo: "Depois do “sim”",
    descricao:
      "Perguntas com 4 alternativas (deixe vazia a que não quiser). Coloque as respostas reais de vocês!",
    secao: "quiz",
    campos: [
      L("pergunta", "Pergunta"),
      T("a", "Alternativa A"),
      T("b", "Alternativa B"),
      T("c", "Alternativa C"),
      T("d", "Alternativa D"),
      {
        chave: "correta",
        rotulo: "Resposta certa",
        tipo: "selecao",
        opcoes: ["a", "b", "c", "d"].map((v) => ({ valor: v, rotulo: v.toUpperCase() })),
      },
      L("explicacao", "Comentário depois de responder"),
    ],
    resumo: (i) => corta(i.pergunta),
    novo: () => ({
      id: novoId(),
      pergunta: "",
      a: "",
      b: "",
      c: "",
      d: "",
      correta: "a",
      explicacao: "",
    }),
  },
  {
    chave: "resultados",
    titulo: "Quiz do casal: resultados",
    grupo: "Depois do “sim”",
    descricao: "Mostra o resultado de maior “mínimo” que a porcentagem de acertos alcança.",
    campos: [
      { chave: "minimo", rotulo: "A partir de (% de acertos)", tipo: "numero" },
      T("titulo", "Título"),
      L("texto", "Texto"),
    ],
    resumo: (i) => `${i.minimo ?? 0}% · ${corta(i.titulo, 36)}`,
    novo: () => ({ id: novoId(), minimo: 0, titulo: "", texto: "" }),
  },
  {
    chave: "envelopes",
    titulo: "Abra quando...",
    grupo: "Depois do “sim”",
    descricao: "Cartinhas para cada momento.",
    secao: "abraQuando",
    campos: [
      T("quando", "Abra quando...", "Ex.: Abra quando estiver com saudade"),
      E("emoji", "Emoji"),
      T("titulo", "Título da carta"),
      L("carta", "Carta"),
    ],
    resumo: (i) => corta(i.quando, 50),
    novo: () => ({ id: novoId(), quando: "", emoji: "💌", titulo: "", carta: "" }),
  },
  {
    chave: "capsulas",
    titulo: "Cápsula do tempo",
    grupo: "Depois do “sim”",
    descricao: "Cartas que só abrem na data marcada (à meia-noite).",
    secao: "capsulas",
    campos: [E("emoji", "Emoji"), T("titulo", "Título"), D("data", "Abre em"), L("carta", "Carta")],
    resumo: (i) => `${i.data ?? ""} · ${corta(i.titulo, 36)}`,
    novo: () => ({ id: novoId(), emoji: "💌", titulo: "", data: "", carta: "" }),
  },
  {
    chave: "vales",
    titulo: "Vales",
    grupo: "Depois do “sim”",
    descricao: "Vales que ela pode resgatar uma vez.",
    secao: "vales",
    campos: [E("emoji", "Emoji"), T("titulo", "Título"), T("descricao", "Descrição")],
    resumo: (i) => `${i.emoji ?? ""} ${corta(i.titulo, 40)}`,
    novo: () => ({ id: novoId(), emoji: "🎁", titulo: "", descricao: "" }),
  },
  {
    chave: "cupons",
    titulo: "Cupons de reclamação",
    grupo: "Depois do “sim”",
    descricao: "Versão divertida dos vales.",
    secao: "cupons",
    campos: [E("emoji", "Emoji"), T("titulo", "Título"), T("descricao", "Descrição")],
    resumo: (i) => `${i.emoji ?? ""} ${corta(i.titulo, 40)}`,
    novo: () => ({ id: novoId(), emoji: "🎟️", titulo: "", descricao: "" }),
  },
  {
    chave: "paginasDiario",
    titulo: "Vampira: páginas do diário",
    grupo: "Depois do “sim”",
    descricao: "As páginas do diário do vampiro apaixonado.",
    secao: "vampira",
    campos: [
      T("data", "Data ou título da página", "Ex.: Noite de lua cheia"),
      L("texto", "Anotação"),
    ],
    resumo: (i) => `${corta(i.data, 24)} · ${corta(i.texto, 30)}`,
    novo: () => ({ id: novoId(), data: "", texto: "" }),
  },
];

export const NOMES_SECOES: Record<SecaoId, string> = {
  timeline: "Linha do tempo",
  album: "Álbum de polaroids",
  mapa: "Mapa do tesouro",
  playlist: "Playlist",
  motivos: "Motivos pelos quais eu te amo",
  reino: "Reino Encantado",
  vampira: "Noite eterna (vampira)",
  regras: "Regras do namoro",
  quiz: "Quiz do casal",
  abraQuando: "Abra quando...",
  capsulas: "Cápsula do tempo",
  vales: "Vales",
  cupons: "Cupons de reclamação",
  memoria: "Jogo da memória",
};

const OPCOES_ESTILO = [
  { valor: "foto", rotulo: "Fotos de cinema" },
  { valor: "ilustrado", rotulo: "Ilustrado" },
];

export const CAMPOS_CONFIG: Campo[] = [
  {
    chave: "estiloReino",
    rotulo: "Estilo das cenas do Reino Encantado",
    tipo: "selecao",
    opcoes: OPCOES_ESTILO,
    ajuda:
      "Fotos de cinema: cenas fotográficas com zoom lento. Ilustrado: desenhos em que ela escolhe a cor do vestido.",
  },
  {
    chave: "estiloVampira",
    rotulo: "Estilo da seção da vampira",
    tipo: "selecao",
    opcoes: OPCOES_ESTILO,
    ajuda:
      "Fotos de cinema: janela gótica com velas. Ilustrado: lua de sangue, casarão e velas desenhados.",
  },
  {
    chave: "mostrarClipes",
    rotulo: "Mostrar os clipes de vídeo (Reino Encantado e vampira)",
    tipo: "booleano",
  },
  T("whatsapp", "Seu WhatsApp (só números, com 55 + DDD)", "Ex.: 5522998338818"),
  T("pin", "Senha de entrada (a data)", "Ex.: 05092025"),
  D("dataInicio", "Data em que a história começou (contador)"),
  T("apelido", "Nome padrão da princesa no Reino Encantado"),
  { chave: "fotoPrincipal", rotulo: "Foto principal (primeira tela)", tipo: "foto" },
  L("mensagemResposta", "Mensagem do botão “Responder”"),
  L("mensagemAcordo", "Mensagem do acordo das regras"),
];

export const CAMPOS_SEGREDO: Campo[] = [
  T("titulo", "Título"),
  L("texto", "Texto"),
  T("assinatura", "Assinatura"),
];
