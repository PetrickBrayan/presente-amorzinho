/*
 * Publicação pelo GitHub: o painel admin grava public/conteudo.json (e as fotos novas) direto no
 * repositório, usando a API do GitHub e um token pessoal. O workflow então publica o site de novo.
 */
import type { Conteudo } from "./modelo";

export type Alvo = { dono: string; repo: string; branch: string };

export const ALVO_PADRAO: Alvo = {
  dono: "petrickbrayan",
  repo: "presente-amorzinho",
  branch: "main",
};

export function detectarAlvo(loc: Pick<Location, "hostname" | "pathname"> = window.location): Alvo {
  if (loc.hostname.endsWith(".github.io")) {
    const dono = loc.hostname.split(".")[0] ?? ALVO_PADRAO.dono;
    const repo = loc.pathname.split("/")[1] || ALVO_PADRAO.repo;
    return { ...ALVO_PADRAO, dono, repo };
  }
  return ALVO_PADRAO;
}

type Opcoes = { token: string; alvo: Alvo; fetcher?: typeof fetch };

const API = "https://api.github.com";

function cabecalhos(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

export function paraBase64Utf8(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

export const dataUrlParaBase64 = (dataUrl: string) => dataUrl.slice(dataUrl.indexOf(",") + 1);

const urlConteudo = (alvo: Alvo, caminho: string) =>
  `${API}/repos/${alvo.dono}/${alvo.repo}/contents/${caminho.split("/").map(encodeURIComponent).join("/")}`;

async function lerSha(caminho: string, o: Opcoes): Promise<string | undefined> {
  const f = o.fetcher ?? fetch;
  const r = await f(`${urlConteudo(o.alvo, caminho)}?ref=${encodeURIComponent(o.alvo.branch)}`, {
    headers: cabecalhos(o.token),
    cache: "no-store",
  });
  if (r.status === 404) return undefined;
  if (!r.ok) throw new Error(await mensagemDeErro(r));
  const j = (await r.json()) as { sha?: string };
  return j.sha;
}

async function mensagemDeErro(r: Response): Promise<string> {
  if (r.status === 401) return "Token inválido ou expirado (erro 401).";
  if (r.status === 403)
    return "O token não tem permissão para escrever neste repositório (erro 403).";
  if (r.status === 404)
    return "Repositório não encontrado. Confira o dono e o nome do repositório (erro 404).";
  try {
    const j = (await r.json()) as { message?: string };
    return `GitHub respondeu ${r.status}: ${j.message ?? "erro desconhecido"}`;
  } catch {
    return `GitHub respondeu ${r.status}.`;
  }
}

export async function validarToken(o: Opcoes): Promise<{ ok: boolean; erro?: string }> {
  const f = o.fetcher ?? fetch;
  try {
    const r = await f(`${API}/repos/${o.alvo.dono}/${o.alvo.repo}`, {
      headers: cabecalhos(o.token),
    });
    if (!r.ok) return { ok: false, erro: await mensagemDeErro(r) };
    const j = (await r.json()) as { permissions?: { push?: boolean } };
    if (j.permissions && !j.permissions.push) {
      return {
        ok: false,
        erro: "O token consegue ler, mas não escrever. Dê a permissão “Contents: Read and write”.",
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, erro: "Sem conexão com o GitHub." };
  }
}

/** Cria ou atualiza um arquivo (base64) no repositório. */
export async function gravarArquivo(caminho: string, base64: string, mensagem: string, o: Opcoes) {
  const f = o.fetcher ?? fetch;
  const sha = await lerSha(caminho, o);
  const r = await f(urlConteudo(o.alvo, caminho), {
    method: "PUT",
    headers: cabecalhos(o.token),
    body: JSON.stringify({
      message: mensagem,
      content: base64,
      branch: o.alvo.branch,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!r.ok) throw new Error(await mensagemDeErro(r));
}

export async function apagarArquivo(caminho: string, mensagem: string, o: Opcoes) {
  const f = o.fetcher ?? fetch;
  const sha = await lerSha(caminho, o);
  if (!sha) return;
  const r = await f(urlConteudo(o.alvo, caminho), {
    method: "DELETE",
    headers: cabecalhos(o.token),
    body: JSON.stringify({ message: mensagem, sha, branch: o.alvo.branch }),
  });
  if (!r.ok) throw new Error(await mensagemDeErro(r));
}

const ehEnvioNovo = (src: string) => src.startsWith("data:image/");
const nomeArquivoFoto = (id: string) =>
  `fotos/${id.replace(/[^a-z0-9_-]/gi, "")}-${Date.now().toString(36)}.jpg`;

/**
 * Publica o conteúdo. Fotos novas (data:) viram arquivos em public/fotos; fotos removidas
 * (existiam na versão publicada e não existem mais) são apagadas. Devolve o conteúdo final.
 */
export async function publicar(
  novo: Conteudo,
  anterior: Conteudo,
  o: Opcoes,
  progresso: (msg: string) => void = () => {},
): Promise<Conteudo> {
  const final: Conteudo = structuredClone(novo);

  const fotosParaEnviar = final.fotos.filter((x) => ehEnvioNovo(x.src));
  let n = 0;
  for (const foto of fotosParaEnviar) {
    n++;
    progresso(`Enviando foto ${n} de ${fotosParaEnviar.length}...`);
    const caminho = nomeArquivoFoto(foto.id);
    await gravarArquivo(
      `public/${caminho}`,
      dataUrlParaBase64(foto.src),
      "Admin: nova foto do álbum",
      o,
    );
    foto.src = caminho;
  }
  // a foto principal também pode ser um envio novo
  if (ehEnvioNovo(final.config.fotoPrincipal)) {
    progresso("Enviando a foto principal...");
    const caminho = nomeArquivoFoto("principal");
    await gravarArquivo(
      `public/${caminho}`,
      dataUrlParaBase64(final.config.fotoPrincipal),
      "Admin: foto principal",
      o,
    );
    final.config.fotoPrincipal = caminho;
  }

  progresso("Gravando o conteúdo...");
  await gravarArquivo(
    "public/conteudo.json",
    paraBase64Utf8(JSON.stringify(final, null, 2) + "\n"),
    "Admin: atualiza o conteúdo do presente",
    o,
  );

  const ainda = new Set([...final.fotos.map((x) => x.src), final.config.fotoPrincipal]);
  const removidas = [...anterior.fotos.map((x) => x.src), anterior.config.fotoPrincipal].filter(
    (src) => src.startsWith("fotos/") && !ainda.has(src),
  );
  for (const src of removidas) {
    progresso("Removendo foto antiga...");
    try {
      await apagarArquivo(`public/${src}`, "Admin: remove foto", o);
    } catch {
      /* limpeza é opcional */
    }
  }

  progresso("Pronto! O site será atualizado em 1 a 2 minutos.");
  return final;
}

/** Reduz uma imagem escolhida a no máximo `lado` px e devolve um data URL JPEG. */
export function reduzirImagem(arquivo: File, lado = 1200, qualidade = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, lado / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * escala);
      c.height = Math.round(img.height * escala);
      const ctx = c.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Seu navegador não conseguiu processar a imagem."));
        return;
      }
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", qualidade));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não consegui abrir essa imagem."));
    };
    img.src = url;
  });
}

/** Lê um arquivo qualquer como base64 (para músicas). */
export function lerComoBase64(arquivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(dataUrlParaBase64(String(leitor.result)));
    leitor.onerror = () => reject(new Error("Não consegui ler o arquivo."));
    leitor.readAsDataURL(arquivo);
  });
}
