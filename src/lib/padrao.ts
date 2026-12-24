/*
 * Conteúdo padrão do presente (o que aparece enquanto nada foi publicado pelo painel admin).
 * Os textos longos mantêm exatamente o que já existia; as seções novas ganham rascunhos que
 * podem ser trocados no admin.
 */
import {
  ENVELOPES,
  HISTORIA,
  MARCOS,
  MENSAGEM_ACORDO,
  MENSAGEM_RESPOSTA,
  MENSAGENS_NAO_PADRAO,
  MOTIVOS,
  NOME_PADRAO,
  REGRAS,
  SEGREDO,
  VALES,
} from "./conteudo";
import { type Conteudo, type Paragrafo, VERSAO_CONTEUDO } from "./modelo";

const comIds = <T extends object>(prefixo: string, itens: readonly T[]) =>
  itens.map((x, i) => ({ id: `${prefixo}${i + 1}`, ...x }));

const par = (prefixo: string, textos: string[], destaques: number[] = []): Paragrafo[] =>
  textos.map((texto, i) => ({
    id: `${prefixo}${i + 1}`,
    texto,
    ...(destaques.includes(i) ? { destaque: true } : {}),
  }));

/* ---------- textos curtos editáveis: [chave, grupo, rótulo, valor, longo?] ---------- */
type DefTexto = [chave: string, grupo: string, rotulo: string, valor: string, longo?: boolean];

export const TEXTOS_DEF: DefTexto[] = [
  ["intro.eyebrow", "Entrada", "Intro: linha pequena", "Uma pequena lembrança"],
  ["intro.titulo", "Entrada", "Intro: título", "Antes de começar..."],
  [
    "intro.texto",
    "Entrada",
    "Intro: texto",
    "Tem uma música esperando para tocar, algumas palavras que eu queria te dizer e uma pequena pergunta no final.",
    true,
  ],
  ["intro.botao", "Entrada", "Intro: botão", "♫ Ligar a vitrola"],
  ["pin.titulo", "Entrada", "Senha: título", "Antes de entrar..."],
  [
    "pin.texto",
    "Entrada",
    "Senha: texto",
    "Essa pequena história tem uma chave que só nós dois conhecemos.",
    true,
  ],
  [
    "pin.erro",
    "Entrada",
    "Senha: mensagem de erro",
    "Essa não é a nossa data... tenta de novo, amorzinho.",
  ],
  ["pin.dica", "Entrada", "Senha: dica", "Dica: o dia em que a nossa história começou."],

  ["abertura.eyebrow", "Abertura", "Linha pequena", "Para você"],
  ["abertura.linha1", "Abertura", "Título (linha 1)", "Para o meu"],
  ["abertura.linha2", "Abertura", "Título (linha 2, em letra cursiva)", "Zé jacaré..."],
  [
    "abertura.frase",
    "Abertura",
    "Frase de destaque",
    '"...porque algumas histórias a gente não quer que terminem."',
    true,
  ],
  ["abertura.legenda", "Abertura", "Legenda da foto", "nós dois, em algum lugar do mundo"],
  ["abertura.assinatura", "Abertura", "Assinatura", "Com amor, seu amorzinho ♡"],

  ["pergunta.eyebrow", "A pergunta", "Linha pequena", "E agora eu preciso saber uma coisa..."],
  ["pergunta.antes", "A pergunta", "Pergunta: início", "Você aceita continuar sendo o meu"],
  ["pergunta.destaque", "A pergunta", "Pergunta: palavra em destaque", "amorzinho"],
  ["pergunta.depois", "A pergunta", "Pergunta: final", "para todo o sempre?"],
  ["pergunta.sim", "A pergunta", "Botão Sim", "♥ Sim, para sempre"],

  ["final.titulo", "Final", "Título", "É para"],
  ["final.destaque", "Final", "Título: palavra em destaque", "sempre."],
  ["final.decidido", "Final", "Frase 1", "Então está decidido."],
  [
    "final.texto",
    "Final",
    "Frase 2",
    "Eu e você. Hoje, amanhã e em todos aqueles dias que ainda nem chegaram.",
    true,
  ],
  ["final.obrigado", "Final", "Frase 3", "Obrigado por ser meu amorzinho."],
  [
    "final.ultima",
    "Final",
    "Chamada para a carta",
    "Mas eu ainda guardei uma última coisa para você...",
  ],

  ["carta.eyebrow", "Carta", "Linha pequena", "Uma coisa que eu ainda sonho em viver"],
  ["carta.titulo", "Carta", "Título", "Para minha futura esposa"],
  ["carta.pequeno", "Carta", "Linha dentro do papel", "Para guardar no coração"],
  ["carta.saudacao", "Carta", "Saudação", "Meu amorzinho,"],
  ["carta.despedida", "Carta", "Despedida", "Com todo o meu amor,"],
  ["carta.assinatura", "Carta", "Assinatura", "seu amorzinho ♡"],
  ["carta.rodape", "Carta", "Rodapé", "e que esse seja só o começo da nossa história"],
  ["carta.maisTitulo", "Carta", "Bloco final: título", "Tem mais uma coisa..."],
  [
    "carta.mais1",
    "Carta",
    "Bloco final: frase 1",
    "Se um dia você esquecer o quanto eu te amo, volte aqui.",
    true,
  ],
  [
    "carta.mais2",
    "Carta",
    "Bloco final: frase 2",
    "E se eu pudesse escolher novamente, escolheria você.",
    true,
  ],
  [
    "carta.mais3",
    "Carta",
    "Bloco final: frase 3",
    "Nossa história ainda tem muita coisa para viver.",
    true,
  ],

  ["compromisso.eyebrow", "Compromisso", "Linha pequena", "Um documento para guardar entre nós"],
  ["compromisso.titulo", "Compromisso", "Título da seção", "Carta de compromisso"],
  ["compromisso.data", "Compromisso", "Data de escrita", "Escrita em 3 de outubro de 2026"],
  ["compromisso.cabecalho", "Compromisso", "Título dentro do papel", "Carta de Compromisso"],
  [
    "compromisso.subtitulo",
    "Compromisso",
    "Subtítulo",
    "Para dois corações que decidiram caminhar na mesma direção",
  ],
  [
    "compromisso.convite",
    "Compromisso",
    "Convite para assinar",
    "Se você quiser guardar este momento comigo, escreva seu nome abaixo e assine este pequeno compromisso do nosso jeito.",
    true,
  ],
  [
    "compromisso.frase",
    "Compromisso",
    "Frase depois do papel",
    "Que 2027 seja o ano que hoje desejamos. E que, se a vida escolher outro momento para nós, a única coisa que nunca mude seja a vontade de continuar escrevendo essa história juntos.",
    true,
  ],

  ["album.eyebrow", "Álbum", "Linha pequena", "Cada foto, uma lembrança"],
  ["album.titulo", "Álbum", "Título", "Nosso álbum"],
  [
    "album.sub",
    "Álbum",
    "Subtítulo",
    "Toque numa foto para virar e ler o que escrevi atrás.",
    true,
  ],
  ["mapa.eyebrow", "Mapa", "Linha pequena", "Onde a nossa história aconteceu"],
  ["mapa.titulo", "Mapa", "Título", "Mapa do tesouro"],
  [
    "mapa.sub",
    "Mapa",
    "Subtítulo",
    "Cada marca é um lugar que virou lembrança. Toque para abrir.",
    true,
  ],
  ["playlist.eyebrow", "Playlist", "Linha pequena", "A trilha sonora da gente"],
  ["playlist.titulo", "Playlist", "Título", "Nossa playlist"],
  ["playlist.sub", "Playlist", "Subtítulo", "Cada música tem um motivo para estar aqui.", true],
  ["quiz.eyebrow", "Quiz", "Linha pequena", "Será que você sabe tudo sobre nós?"],
  ["quiz.titulo", "Quiz", "Título", "Quiz do casal"],
  [
    "quiz.sub",
    "Quiz",
    "Subtítulo",
    "Responda com o coração (e com um pouquinho de memória).",
    true,
  ],
  [
    "capsulas.eyebrow",
    "Cápsula do tempo",
    "Linha pequena",
    "Algumas coisas só abrem na hora certa",
  ],
  ["capsulas.titulo", "Cápsula do tempo", "Título", "Cápsula do tempo"],
  [
    "capsulas.sub",
    "Cápsula do tempo",
    "Subtítulo",
    "Eu deixei cartas trancadas, esperando uma data. Volte aqui quando chegar a hora.",
    true,
  ],
  ["cupons.eyebrow", "Cupons", "Linha pequena", "Direitos garantidos por lei (a nossa)"],
  ["cupons.titulo", "Cupons", "Título", "Cupons de reclamação"],
  [
    "cupons.sub",
    "Cupons",
    "Subtítulo",
    "Use com sabedoria. Os cupons não são cumulativos... ou são? Quem decide sou eu.",
    true,
  ],

  ["vampira.eyebrow", "Vampira", "Linha pequena", "Depois que o sol se põe..."],
  ["vampira.titulo", "Vampira", "Título", "Minha vampira"],
  [
    "vampira.intro",
    "Vampira",
    "Introdução",
    "Eu sempre soube: você nasceu para as noites longas, para a luz de velas e para os romances de eternidade. Então esta parte é toda sua, do jeito que você gosta.",
    true,
  ],
  ["vampira.morcegosBotao", "Vampira", "Botão dos morcegos", "🦇 Transformar-se em morcegos"],
  [
    "vampira.morcegosResposta",
    "Vampira",
    "Frase depois dos morcegos",
    "Pode virar morcego, névoa ou sombra. Eu sempre vou saber te encontrar.",
    true,
  ],
  ["vampira.pactoTitulo", "Vampira", "Pacto: título", "O pacto de sangue (e de amor)"],
  [
    "vampira.pactoTexto",
    "Vampira",
    "Pacto: instrução",
    "Segure o selo até ele se fechar. Dizem que os pactos feitos à luz de velas nunca se quebram.",
    true,
  ],
  [
    "vampira.pactoSelado",
    "Vampira",
    "Pacto: depois de selado",
    "Pacto selado. Que a eternidade tenha o nosso nome.",
    true,
  ],
  ["vampira.diarioTitulo", "Vampira", "Diário: título", "Diário de um vampiro apaixonado"],
];

const CLAUSULAS = [
  {
    titulo: "I — Da escolha",
    textos:
      "Eu prometo continuar escolhendo você. Não somente nos dias bonitos, mas também nos dias comuns, nos dias cansativos e naqueles em que a vida parecer um pouco mais difícil.",
    lista: [
      "Escolher você mesmo quando a rotina tentar transformar tudo em costume.",
      "Ouvir seus sonhos, respeitar seus medos e comemorar suas conquistas como se fossem minhas também.",
      "Segurar sua mão nos momentos em que você precisar de força e aceitar a sua mão quando for a minha vez de precisar.",
      "Fazer da nossa casa um lugar onde exista paz, carinho, risada e espaço para sermos exatamente quem somos.",
    ].join("\n"),
  },
  {
    titulo: "II — Do nosso dia",
    textos: [
      "Prometo que, quando chegar o dia do nosso casamento, eu vou olhar para você e lembrar de todas as versões de nós que precisaram existir para chegarmos até ali. Vou lembrar do começo, das conversas, das brincadeiras, das dificuldades, dos planos e de tudo aquilo que somente nós entendemos.",
      "E, mesmo que o vestido, a música, o lugar ou a data sejam diferentes daqueles que hoje imaginamos, quero que uma coisa permaneça exatamente igual: a pessoa diante de mim será você.",
    ].join("\n\n"),
    lista: "",
  },
  {
    titulo: "III — Da vida depois do sim",
    textos: [
      "Eu não quero que o casamento seja o fim de uma história bonita. Quero que seja o começo da parte em que a gente descobre como é dividir a vida de verdade.",
      "Quero chegar em casa e encontrar você. Quero preparar alguma coisa para nós. Quero aparecer com um pequeno presente porque passei por algum lugar e lembrei de você. Quero conhecer nossas manias, nossas rotinas, nossos lugares preferidos e até aquelas pequenas implicâncias que provavelmente vão continuar existindo depois do casamento.",
      "Eu não quero somente casar com você. Quero continuar construindo a nossa vida depois que a festa acabar.",
    ].join("\n\n"),
    lista: "",
  },
  {
    titulo: "IV — Dos dias difíceis",
    textos: [
      "Prometo não achar que amar é viver somente de dias perfeitos. Quando houver contas, trabalho, preocupação, cansaço, silêncio ou qualquer outro peso, quero me lembrar de que o problema está de um lado e nós dois estamos do outro.",
      "Não prometo nunca errar. Prometo tentar reconhecer quando eu errar. Não prometo saber sempre o que dizer. Prometo não deixar de tentar conversar. E não prometo que todos os dias serão fáceis; prometo que, enquanto pudermos, não deixarei de escolher caminhar ao seu lado.",
    ].join("\n\n"),
    lista: "",
  },
  {
    titulo: "V — Do futuro",
    textos: [
      "Não sei exatamente onde estaremos daqui a cinco, dez ou vinte anos. Não sei quantas mudanças a vida vai colocar no nosso caminho. Mas existe uma parte desse futuro que eu consigo imaginar com uma clareza bonita: eu quero descobrir tudo isso com você.",
      "Se for 2027, eu vou agradecer por termos chegado até lá. Se for depois, eu vou agradecer do mesmo jeito, porque a espera nunca será maior do que a vontade de viver a vida inteira ao seu lado.",
      "A data pode mudar. O sonho pode precisar esperar. O nosso desejo, porém, continua sendo o mesmo: nós dois.",
    ].join("\n\n"),
    lista: "",
  },
];

export const PADRAO: Conteudo = {
  versao: VERSAO_CONTEUDO,
  config: {
    whatsapp: "5522998338818",
    pin: "05092025",
    dataInicio: "2025-09-05",
    apelido: NOME_PADRAO,
    mensagemResposta: MENSAGEM_RESPOSTA,
    mensagemAcordo: MENSAGEM_ACORDO,
    fotoPrincipal: "foto.jpg",
    tema: "classico",
    botaoAdmin: true,
    estiloReino: "foto",
    estiloVampira: "foto",
    mostrarClipes: true,
  },
  textos: Object.fromEntries(TEXTOS_DEF.map(([chave, , , valor]) => [chave, valor])),
  secoes: {
    timeline: true,
    album: true,
    mapa: true,
    playlist: true,
    motivos: true,
    reino: true,
    vampira: true,
    regras: true,
    quiz: true,
    abraQuando: true,
    capsulas: true,
    vales: true,
    cupons: true,
    memoria: true,
  },
  abertura: par(
    "ab",
    [
      "Eu poderia tentar escrever um texto enorme explicando tudo o que você significa para mim.",
      "Poderia falar sobre cada momento, cada conversa, cada risada, cada detalhe que fez você se tornar uma parte tão importante da minha vida.",
      "Mas acho que, no final das contas, algumas coisas simplesmente não cabem direito em palavras.",
      "Então eu só quero que você saiba que, entre todas as pessoas, lugares, momentos e caminhos que poderiam ter acontecido, eu sou muito feliz por ter encontrado você.",
      "E se eu pudesse escolher novamente, escolheria você.",
    ],
    [4],
  ),
  carta: par(
    "ca",
    [
      "Tem uma coisa que talvez eu não fale tantas vezes quanto deveria, mas que passa pela minha cabeça mais do que você imagina: eu não vejo a hora de casar com você.",
      "Eu não penso somente naquele dia bonito, com você de branco e eu te olhando, tentando fingir que não estou completamente emocionado. Eu penso principalmente em tudo que vem depois.",
      "Eu sonho com a nossa vida juntos.",
      "Penso em ter uma casa que seja nossa. Em chegar em casa depois de um dia cansativo e saber que vou encontrar você. Em poder te chamar de minha esposa e ainda sentir aquela felicidade meio absurda de pensar que a pessoa que está ali comigo é justamente você.",
      "Penso nas coisas simples também. Em preparar alguma coisa para você. Em chegar depois de você e aparecer com um presentinho porque lembrei de alguma coisa que você gosta. Em descobrir nossas pequenas rotinas, nossos lugares preferidos e aquelas brincadeiras que provavelmente só nós dois vamos entender.",
      "Quero estar presente nos dias incríveis e também nos dias comuns. Nos dias em que a gente estiver comemorando alguma conquista e nos dias em que tudo parecer dar errado.",
      "Eu não quero apenas casar com você. Eu quero construir uma vida com você.",
      `Quero que a palavra "casa" tenha o seu abraço. Quero que "família" tenha nós dois. Quero que "futuro" seja uma coisa que a gente imagine juntos.`,
      "E se um dia a nossa vida estiver cheia de contas, trabalho, responsabilidades, bagunça, cansaço e aqueles dias em que nada dá certo, eu ainda quero poder olhar para você e saber que somos nós contra o mundo.",
      "Porque no fim das contas, não é uma vida perfeita que eu imagino. É uma vida nossa.",
      "Com nossos momentos bons, nossas implicâncias, nossas risadas, nossos planos, nossos erros, nossas conquistas e um monte de histórias que ainda nem existem.",
      "Eu ainda não sei exatamente como será o nosso futuro. Mas tem uma coisa que eu sei: eu quero descobrir tudo isso com você.",
    ],
    [2, 6],
  ),
  compromissoAbertura: par(
    "co",
    [
      "Meu amorzinho, existem documentos que servem para registrar negócios, datas e obrigações. Este não. Este existe somente para registrar uma vontade que mora em mim há algum tempo: a vontade de fazer da nossa história uma vida inteira.",
      "Eu quero casar com você. Quero viver aquele dia em que, depois de tantos planos, olhares e sonhos, nós finalmente estaremos diante de tudo aquilo que imaginamos juntos.",
      "Se depender do meu desejo, eu quero que o nosso casamento aconteça em 2027.",
      "Mas deixo isto escrito da maneira mais sincera que consigo: 2027 é o ano que eu desejo, não uma cobrança. Não existe neste papel uma data que valha mais do que nós dois.",
      "Se a vida trouxer alguma circunstância que nos faça esperar, nós esperaremos. Se precisarmos mudar a data, mudaremos. Se for necessário recomeçar os planos, recomeçaremos. Eu não quero um calendário perfeito; quero que, quando o nosso dia chegar, ele seja verdadeiramente nosso.",
    ],
    [2],
  ),
  clausulas: comIds("cl", CLAUSULAS),
  compromissoFecho: par("cf", [
    "Portanto, deixo registrado neste pequeno documento que eu quero casar com você, construir uma casa com você, formar uma família com você e envelhecer descobrindo novas razões para continuar te escolhendo.",
    "E se algum dia nós encontrarmos esta carta anos depois, espero que possamos olhar um para o outro e sorrir, sabendo que aquilo que começou como uma promessa escrita em uma folha acabou virando a nossa vida.",
  ]),
  juramentos: comIds("ju", [
    { texto: "Eu escolho você." },
    { texto: "Eu quero me casar com você." },
    { texto: "Eu quero uma vida nossa." },
  ]),
  mensagensNao: comIds(
    "nao",
    MENSAGENS_NAO_PADRAO.map((texto) => ({ texto })),
  ),
  marcos: comIds("ma", MARCOS),
  motivos: comIds(
    "mo",
    MOTIVOS.map((texto) => ({ texto })),
  ),
  historia: HISTORIA.map((h, i) => ({
    id: `hi${i + 1}`,
    titulo: h.titulo,
    texto: h.texto,
    extra: h.extra ?? "",
  })),
  regras: REGRAS.map((r) => ({ ...r })),
  envelopes: comIds("en", ENVELOPES),
  vales: VALES.map((v) => ({ ...v })),
  cupons: [
    {
      id: "q1",
      emoji: "😤",
      titulo: "1 reclamação perdoada",
      descricao: "Vale uma reclamação sem consequências: eu escuto, concordo e faço carinho.",
    },
    {
      id: "q2",
      emoji: "🙊",
      titulo: "1 erro sem “eu avisei”",
      descricao: "Vale errar uma vez sem ouvir a frase proibida.",
    },
    {
      id: "q3",
      emoji: "⏰",
      titulo: "1 atraso perdoado",
      descricao: "Sem bronca, desde que venha uma mensagem avisando e um sorriso na chegada.",
    },
    {
      id: "q4",
      emoji: "🍕",
      titulo: "1 escolha de comida sem reclamar",
      descricao: "Você escolhe. Eu como feliz. Sem comentários.",
    },
    {
      id: "q5",
      emoji: "😴",
      titulo: "1 soneca extra",
      descricao: "Mais 10 minutinhos de sono. Que vão virar 40, eu sei.",
    },
  ],
  faixas: [
    {
      id: "f1",
      nome: "Video Games",
      descricao: "porque algumas músicas parecem contar a nossa história.",
      arquivo: "Video Games.mp3",
    },
    {
      id: "f2",
      nome: "Young and Beautiful",
      descricao: "para lembrar que certas coisas vão muito além do tempo.",
      arquivo: "Young and Beautiful.mp3",
    },
    {
      id: "f3",
      nome: "Say Yes To Heaven",
      descricao: "porque algumas respostas a gente já sabe de cor.",
      arquivo: "Yes To Heaven.mp3",
    },
    {
      id: "f4",
      nome: "Salvatore",
      descricao: "para deixar essa pequena história ainda mais especial.",
      arquivo: "Salvatore.mp3",
    },
  ],
  perguntas: [
    {
      id: "pq1",
      pergunta: "Em que dia a nossa história começou?",
      a: "05/09/2025",
      b: "05/10/2025",
      c: "09/05/2025",
      d: "15/09/2025",
      correta: "a",
      explicacao: "Desde esse dia, tudo ficou melhor.",
    },
    {
      id: "pq2",
      pergunta: "Em que ano eu sonho com o nosso casamento?",
      a: "2026",
      b: "2027",
      c: "2028",
      d: "2030",
      correta: "b",
      explicacao: "Mas lembre: é um sonho, nunca uma cobrança.",
    },
    {
      id: "pq3",
      pergunta: "Qual música abre a nossa vitrola?",
      a: "Video Games",
      b: "Young and Beautiful",
      c: "Say Yes To Heaven",
      d: "Salvatore",
      correta: "a",
      explicacao: "A primeira da lista, para começar a noite.",
    },
    {
      id: "pq4",
      pergunta: "Qual é a primeira regra do nosso namoro?",
      a: "Na dúvida, escolha o carinho.",
      b: "Nunca dormir brigados.",
      c: "Sempre dividir a sobremesa.",
      d: "Mandar “boa noite” todo dia.",
      correta: "a",
      explicacao: "É a regra de ouro: vale para todas as outras.",
    },
    {
      id: "pq5",
      pergunta: "Em que mês de 2026 eu escrevi a nossa carta de compromisso?",
      a: "Agosto",
      b: "Outubro",
      c: "Novembro",
      d: "Setembro",
      correta: "b",
      explicacao: "Foi em 3 de outubro de 2026, para ser exato.",
    },
  ],
  resultados: [
    {
      id: "r1",
      minimo: 0,
      titulo: "Precisamos passar mais tempo juntos 😅",
      texto: "Sem problema: a gente tem a vida inteira para você decorar tudo sobre nós.",
    },
    {
      id: "r2",
      minimo: 40,
      titulo: "Quase lá!",
      texto: "Você sabe bastante, mas ainda dá para eu te surpreender.",
    },
    {
      id: "r3",
      minimo: 80,
      titulo: "Você me conhece bem demais",
      texto: "Quase perfeito. Quase. Eu ainda tenho segredos guardados.",
    },
    {
      id: "r4",
      minimo: 100,
      titulo: "Nota máxima ♡",
      texto: "Parceira oficial de todas as aventuras. Eu sabia que você ia arrasar.",
    },
  ],
  capsulas: [
    {
      id: "cp1",
      emoji: "🎄",
      titulo: "Feliz Natal, meu amor",
      data: "2026-12-25",
      carta:
        "Feliz Natal, meu amor. Este ano o meu maior presente já está comigo: você. Que a gente tenha muitos outros natais juntos, cada um com mais luz, mais risada e mais mesa cheia. Obrigado por ter feito parte deste ano de um jeito tão bonito.",
    },
    {
      id: "cp2",
      emoji: "🎆",
      titulo: "O primeiro dia de 2027",
      data: "2027-01-01",
      carta:
        "Começou 2027, o ano que eu desejo tanto. Seja ele o ano do nosso sim ou apenas mais um ano de nós, eu só peço uma coisa: que a gente continue escolhendo um ao outro todos os dias. Feliz ano novo, meu amor.",
    },
    {
      id: "cp3",
      emoji: "💍",
      titulo: "Dois anos de nós",
      data: "2027-09-05",
      carta:
        "Dois anos! Parece que o tempo passou voando e, ao mesmo tempo, que eu te conheço desde sempre. Obrigado por cada dia. Se você está lendo isto, é porque a nossa história continuou, e esse é o melhor final que eu poderia imaginar, que na verdade é só mais um começo.",
    },
  ],
  lugares: [],
  musicas: [
    {
      id: "mu1",
      titulo: "Video Games",
      artista: "Lana Del Rey",
      faixaId: "f1",
      link: "",
      historia:
        "Foi a primeira que eu quis que tocasse quando você abrisse este presente. Tem cara de noite calma, de dois sozinhos no mundo, e é assim que eu me sinto ao seu lado.",
    },
    {
      id: "mu2",
      titulo: "Young and Beautiful",
      artista: "Lana Del Rey",
      faixaId: "f2",
      link: "",
      historia:
        "Para te lembrar de que certas coisas vão muito além do tempo. A beleza passa, mas o que eu sinto por você só cresce.",
    },
    {
      id: "mu3",
      titulo: "Say Yes To Heaven",
      artista: "Lana Del Rey",
      faixaId: "f3",
      link: "",
      historia:
        "Porque algumas respostas a gente já sabe de cor. A pergunta que eu fiz no final deste presente tem a mesma resposta.",
    },
    {
      id: "mu4",
      titulo: "Salvatore",
      artista: "Lana Del Rey",
      faixaId: "f4",
      link: "",
      historia:
        "Para deixar essa pequena história ainda mais especial, com um toque de filme antigo e de verão sem pressa.",
    },
  ],
  fotos: [],
  paginasDiario: [
    {
      id: "dv1",
      data: "Primeira noite",
      texto:
        "Vivi uma eternidade sem saber o que era esperar o amanhecer só para te ver. Agora eu sei.",
    },
    {
      id: "dv2",
      data: "Uma noite qualquer",
      texto:
        "Dizem que vampiros não têm reflexo. Mentira: eu me vejo melhor quando estou ao seu lado.",
    },
    {
      id: "dv3",
      data: "Noite de lua cheia",
      texto:
        "Se a imortalidade vier, eu quero dividi-la com você. E, se não vier, eu quero cada dia mortal ao seu lado como se fosse eterno.",
    },
  ],
  segredo: { ...SEGREDO },
};
