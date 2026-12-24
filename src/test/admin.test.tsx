import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AdminApp } from "@/components/admin/AdminApp";
import {
  analisarSecao,
  ehModelo,
  progressoGeral,
  resumirMudancas,
} from "@/components/admin/analise";
import { COLECOES } from "@/components/admin/esquema";
import { SECOES_ADMIN, secaoAdminPorId } from "@/components/admin/estrutura";
import App from "@/App";
import { Raiz } from "@/Raiz";
import { RASCUNHO_KEY, SESSAO_ADMIN_KEY, verificarSenhaAdmin } from "@/lib/admin";
import { adicionar, atualizar, duplicar, mover, remover } from "@/lib/crud";
import { ConteudoProvider } from "@/lib/conteudoStore";
import { mesclar } from "@/lib/mesclar";
import { PADRAO } from "@/lib/padrao";
import { detectarAlvo, paraBase64Utf8, publicar, validarToken, type Alvo } from "@/lib/repo";
import { sha256Hex } from "@/lib/sha256";
import { lerData, urlDoSite } from "@/lib/modelo";
import { contarOcorrencias, substituirTudo } from "@/lib/substituir";
import { aplicarTema, TEMAS, temaPorId } from "@/lib/tema";

afterEach(cleanup);
beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe("sha256 e senha", () => {
  it("bate com os vetores de teste conhecidos", () => {
    expect(sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
    expect(sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(sha256Hex("a".repeat(100))).toBe(
      "2816597888e4a0d3a36b82b83316ab32680eb8f00f8cd3b904d681246d285a0e",
    );
  });

  it("a senha padrão do admin é reino2026", () => {
    expect(verificarSenhaAdmin("reino2026")).toBe(true);
    expect(verificarSenhaAdmin("reino2027")).toBe(false);
  });
});

describe("CRUD puro", () => {
  const base = [
    { id: "a", v: 1 },
    { id: "b", v: 2 },
    { id: "c", v: 3 },
  ];

  it("adiciona, atualiza e remove sem mexer na lista original", () => {
    expect(adicionar(base, { id: "d", v: 4 })).toHaveLength(4);
    expect(atualizar(base, "b", { v: 9 })[1]!.v).toBe(9);
    expect(remover(base, "a").map((x) => x.id)).toEqual(["b", "c"]);
    expect(base).toHaveLength(3);
  });

  it("move respeitando os limites", () => {
    expect(mover(base, "b", -1).map((x) => x.id)).toEqual(["b", "a", "c"]);
    expect(mover(base, "a", -1).map((x) => x.id)).toEqual(["a", "b", "c"]);
    expect(mover(base, "c", 1).map((x) => x.id)).toEqual(["a", "b", "c"]);
  });

  it("duplica logo depois com id novo", () => {
    const r = duplicar(base, "a");
    expect(r).toHaveLength(4);
    expect(r[1]!.v).toBe(1);
    expect(r[1]!.id).not.toBe("a");
  });
});

describe("mesclar", () => {
  it("completa um JSON antigo com os padrões", () => {
    const m = mesclar({ config: { whatsapp: "123" }, motivos: [{ id: "x", texto: "só um" }] });
    expect(m.config.whatsapp).toBe("123");
    expect(m.config.pin).toBe(PADRAO.config.pin);
    expect(m.motivos).toHaveLength(1);
    expect(m.perguntas).toHaveLength(PADRAO.perguntas.length);
  });

  it("ignora lixo e chaves desconhecidas", () => {
    expect(mesclar("oi").config.pin).toBe(PADRAO.config.pin);
    expect((mesclar({ hack: 1 }) as unknown as Record<string, unknown>).hack).toBeUndefined();
    expect(mesclar({ motivos: "não é lista" }).motivos).toHaveLength(PADRAO.motivos.length);
  });
});

describe("datas e caminhos", () => {
  it("lê datas ISO válidas e recusa as inválidas", () => {
    expect(lerData("2026-12-25")?.getDate()).toBe(25);
    expect(lerData("25/12/2026")).toBeNull();
    expect(lerData("2026-13-40")?.getMonth()).not.toBe(12);
  });

  it("resolve caminhos relativos e absolutos", () => {
    expect(urlDoSite("fotos/a.jpg", "./")).toBe("./fotos/a.jpg");
    expect(urlDoSite("https://x.com/a.jpg", "./")).toBe("https://x.com/a.jpg");
    expect(urlDoSite("data:image/png;base64,AA", "./")).toBe("data:image/png;base64,AA");
  });
});

describe("repo: GitHub API", () => {
  const alvo: Alvo = { dono: "petrick", repo: "amor", branch: "main" };

  it("detecta o repositório pelo endereço do GitHub Pages", () => {
    expect(detectarAlvo({ hostname: "ana.github.io", pathname: "/meu-presente/" })).toEqual({
      dono: "ana",
      repo: "meu-presente",
      branch: "main",
    });
    expect(detectarAlvo({ hostname: "localhost", pathname: "/" }).repo).toBe("presente-amorzinho");
  });

  it("codifica UTF-8 em base64 sem perder acentos", () => {
    const bin = atob(paraBase64Utf8("ação ♡ 日本"));
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    expect(new TextDecoder().decode(bytes)).toBe("ação ♡ 日本");
  });

  it("valida o token pelas permissões", async () => {
    const ok = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ permissions: { push: true } }), { status: 200 }),
      );
    expect((await validarToken({ token: "t", alvo, fetcher: ok })).ok).toBe(true);

    const so = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ permissions: { push: false } }), { status: 200 }),
      );
    expect((await validarToken({ token: "t", alvo, fetcher: so })).ok).toBe(false);

    const ruim = vi.fn().mockResolvedValue(new Response("{}", { status: 401 }));
    expect((await validarToken({ token: "x", alvo, fetcher: ruim })).erro).toMatch(/inválido/);
  });

  it("publica: envia a foto nova, grava o JSON com o caminho e apaga a foto removida", async () => {
    const chamadas: { metodo: string; url: string; corpo?: Record<string, unknown> }[] = [];
    const fetcher = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      const metodo = init?.method ?? "GET";
      chamadas.push({
        metodo,
        url: String(url),
        ...(init?.body ? { corpo: JSON.parse(String(init.body)) } : {}),
      });
      if (metodo === "GET") {
        return String(url).includes("fotos/velha.jpg")
          ? new Response(JSON.stringify({ sha: "sha-velha" }), { status: 200 })
          : new Response("{}", { status: 404 });
      }
      return new Response("{}", { status: 200 });
    }) as unknown as typeof fetch;

    const anterior = {
      ...PADRAO,
      fotos: [{ id: "v", src: "fotos/velha.jpg", legenda: "", data: "", verso: "" }],
    };
    const novo = {
      ...PADRAO,
      fotos: [
        { id: "n1", src: "data:image/jpeg;base64,QUJD", legenda: "Nova", data: "", verso: "" },
      ],
    };
    const msgs: string[] = [];
    const final = await publicar(novo, anterior, { token: "t", alvo, fetcher }, (m) =>
      msgs.push(m),
    );

    expect(final.fotos[0]!.src).toMatch(/^fotos\/n1-.*\.jpg$/);
    const puts = chamadas.filter((c) => c.metodo === "PUT");
    expect(puts.map((p) => decodeURIComponent(p.url).split("/contents/")[1])).toEqual([
      expect.stringMatching(/^public\/fotos\/n1-/),
      "public/conteudo.json",
    ]);
    expect(puts[0]!.corpo!.content).toBe("QUJD");
    const json = JSON.parse(atob(String(puts[1]!.corpo!.content)));
    expect(json.fotos[0].src).toBe(final.fotos[0]!.src);
    const apagou = chamadas.find((c) => c.metodo === "DELETE");
    expect(apagou?.corpo?.sha).toBe("sha-velha");
    expect(msgs.at(-1)).toMatch(/Pronto/);
  });

  it("mostra erro claro quando o token não pode escrever", async () => {
    const fetcher = vi.fn(async (_u: RequestInfo | URL, init?: RequestInit) =>
      init?.method === "PUT"
        ? new Response("{}", { status: 403 })
        : new Response("{}", { status: 404 }),
    ) as unknown as typeof fetch;
    await expect(publicar(PADRAO, PADRAO, { token: "t", alvo, fetcher })).rejects.toThrow(
      /permissão/,
    );
  });
});

describe("análise de progresso", () => {
  it("o conteúdo padrão está todo como modelo (ou vazio)", () => {
    const album = analisarSecao(PADRAO, secaoAdminPorId("album")!);
    expect(album.estado).toBe("modelo");
    const mapa = analisarSecao(PADRAO, secaoAdminPorId("mapa")!);
    expect(mapa.itens).toBe(0);
    expect(progressoGeral(PADRAO, SECOES_ADMIN)).toBe(0);
  });

  it("detecta itens editados e seções ocultas", () => {
    const motivos = PADRAO.motivos.map((m, i) =>
      i === 0 ? { ...m, texto: "Novo motivo meu" } : m,
    );
    const c = { ...PADRAO, motivos };
    const st = analisarSecao(c, secaoAdminPorId("motivos")!);
    expect(st.estado).toBe("parcial");
    expect(st.modelo).toBe(PADRAO.motivos.length - 1);
    expect(ehModelo("motivos", motivos[0]!)).toBe(false);
    expect(ehModelo("motivos", motivos[1]!)).toBe(true);

    const oculto = { ...PADRAO, secoes: { ...PADRAO.secoes, quiz: false } };
    expect(analisarSecao(oculto, secaoAdminPorId("quiz")!).estado).toBe("oculta");
  });

  it("a seção sem nada para editar é 'livre'", () => {
    expect(analisarSecao(PADRAO, secaoAdminPorId("memoria")!).estado).toBe("livre");
  });

  it("o progresso sobe conforme se personaliza", () => {
    const c = {
      ...PADRAO,
      motivos: PADRAO.motivos.map((m) => ({ ...m, texto: m.texto + " (meu)" })),
    };
    expect(progressoGeral(c, SECOES_ADMIN)).toBeGreaterThan(0);
  });

  it("resume as mudanças por seção", () => {
    const novo = {
      ...PADRAO,
      motivos: [...PADRAO.motivos.slice(1), { id: "zz", texto: "novo" }],
      config: { ...PADRAO.config, whatsapp: "1" },
      secoes: { ...PADRAO.secoes, mapa: false },
    };
    const titulos = Object.fromEntries(COLECOES.map((d) => [d.chave, d.titulo]));
    const r = resumirMudancas(novo, PADRAO, titulos);
    expect(r.find((x) => x.rotulo === "Motivos pelos quais eu te amo")?.detalhe).toBe(
      "1 novo, 1 removido",
    );
    expect(r.some((x) => x.rotulo === "Dados e aparência")).toBe(true);
    expect(r.some((x) => x.rotulo === "Seções ligadas/desligadas")).toBe(true);
    expect(resumirMudancas(PADRAO, PADRAO, titulos)).toEqual([]);
  });

  it("todo item do menu aponta para listas e textos que existem", () => {
    for (const s of SECOES_ADMIN) {
      for (const l of s.listas ?? []) expect(COLECOES.some((d) => d.chave === l)).toBe(true);
    }
    expect(new Set(SECOES_ADMIN.map((s) => s.id)).size).toBe(SECOES_ADMIN.length);
  });
});

describe("localizar e substituir", () => {
  it("conta e troca em todos os textos, sem mexer em ids, datas e caminhos", () => {
    const antes = contarOcorrencias(PADRAO, "amorzinho");
    expect(antes).toBeGreaterThan(5);
    const { novo, total } = substituirTudo(PADRAO, "amorzinho", "meu bem");
    expect(total).toBe(antes);
    expect(contarOcorrencias(novo, "amorzinho")).toBe(0);
    expect(novo.config.pin).toBe(PADRAO.config.pin);
    expect(novo.config.dataInicio).toBe(PADRAO.config.dataInicio);
    expect(novo.motivos.map((m) => m.id)).toEqual(PADRAO.motivos.map((m) => m.id));
    expect(novo.faixas.map((f) => f.arquivo)).toEqual(PADRAO.faixas.map((f) => f.arquivo));
  });

  it("respeita maiúsculas quando pedido e trata caracteres especiais", () => {
    const c = { ...PADRAO, motivos: [{ id: "a", texto: "Zzqx (zz) ZZQX zzqx" }] };
    expect(contarOcorrencias(c, "zzqx")).toBe(3);
    expect(contarOcorrencias(c, "zzqx", { diferenciarCaixa: true })).toBe(1);
    expect(contarOcorrencias(c, "(zz)")).toBe(1);
    expect(contarOcorrencias(c, "")).toBe(0);
  });
});

describe("temas", () => {
  it("aplica e remove as variáveis de cor", () => {
    const alvo = document.createElement("div");
    aplicarTema("rose", alvo);
    expect(alvo.style.getPropertyValue("--gold")).toBe(temaPorId("rose").vars["--gold"]);
    aplicarTema("classico", alvo);
    expect(alvo.style.getPropertyValue("--gold")).toBe("");
  });

  it("tema desconhecido cai no clássico", () => {
    expect(temaPorId("xyz").id).toBe("classico");
    expect(TEMAS.length).toBeGreaterThanOrEqual(4);
  });
});

describe("Estúdio de admin", () => {
  const abrir = () =>
    render(
      <ConteudoProvider buscar={false}>
        <AdminApp />
      </ConteudoProvider>,
    );

  const entrar = () => {
    fireEvent.change(screen.getByLabelText("Senha do admin"), { target: { value: "reino2026" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar no estúdio" }));
  };

  const menu = () => within(screen.getByRole("navigation", { name: "Seções do presente" }));
  const rascunho = () => JSON.parse(window.localStorage.getItem(RASCUNHO_KEY)!);

  it("recusa a senha errada e aceita a certa", () => {
    abrir();
    fireEvent.change(screen.getByLabelText("Senha do admin"), { target: { value: "errada" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar no estúdio" }));
    expect(screen.getByRole("alert").textContent).toMatch(/incorreta/);
    entrar();
    expect(screen.getByText(/Vamos deixar o presente com a cara de vocês/)).toBeTruthy();
    expect(window.sessionStorage.getItem(SESSAO_ADMIN_KEY)).toBe("1");
  });

  it("lembra da sessão", () => {
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    expect(screen.queryByLabelText("Senha do admin")).toBeNull();
  });

  it("liga e desliga uma seção pela visão geral", () => {
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    fireEvent.click(screen.getByRole("switch", { name: "Mostrar Quiz do casal no presente" }));
    expect(rascunho().secoes.quiz).toBe(false);
    expect(screen.getByText(/Mudanças não publicadas/)).toBeTruthy();
  });

  it("navega para uma seção e faz o CRUD de itens", () => {
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    fireEvent.click(menu().getByRole("button", { name: /Motivos para amar/ }));
    expect(screen.getByRole("heading", { name: "Motivos para amar" })).toBeTruthy();

    const antes = PADRAO.motivos.length;
    fireEvent.click(screen.getByRole("button", { name: "+ Adicionar" }));
    fireEvent.change(screen.getByLabelText("Motivo"), { target: { value: "Porque sim" } });
    expect(rascunho().motivos).toHaveLength(antes + 1);
    expect(rascunho().motivos.at(-1).texto).toBe("Porque sim");

    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
    expect(rascunho().motivos).toHaveLength(antes);
  });

  it("marca itens que ainda são do modelo e tira a marca ao editar", () => {
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    fireEvent.click(menu().getByRole("button", { name: /Motivos para amar/ }));
    const antes = screen.getAllByText("modelo").length;
    expect(antes).toBeGreaterThan(0);
    fireEvent.click(
      screen.getAllByRole("button", { name: /Porque com você até um dia comum/ })[0]!,
    );
    fireEvent.change(screen.getByLabelText("Motivo"), { target: { value: "Meu motivo" } });
    expect(screen.getAllByText("modelo").length).toBe(antes - 1);
  });

  it("edita textos curtos e restaura o do modelo", () => {
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    fireEvent.click(menu().getByRole("button", { name: /Resposta “sim”/ }));
    fireEvent.change(screen.getByLabelText("Frase 1"), { target: { value: "Fechado!" } });
    expect(rascunho().textos["final.decidido"]).toBe("Fechado!");
    fireEvent.click(screen.getAllByRole("button", { name: "restaurar texto do modelo" })[0]!);
    expect(rascunho().textos["final.decidido"]).toBe("Então está decidido.");
  });

  it("desfaz e refaz as edições", () => {
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    fireEvent.click(screen.getByRole("switch", { name: "Mostrar Quiz do casal no presente" }));
    expect(rascunho().secoes.quiz).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Desfazer" }));
    expect(rascunho().secoes.quiz).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Refazer" }));
    expect(rascunho().secoes.quiz).toBe(false);
  });

  it("edita dados gerais, troca o tema e substitui palavras", () => {
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    fireEvent.click(menu().getByRole("button", { name: /Dados e aparência/ }));
    fireEvent.change(screen.getByLabelText("Seu WhatsApp (só números, com 55 + DDD)"), {
      target: { value: "5521911112222" },
    });
    expect(rascunho().config.whatsapp).toBe("5521911112222");

    fireEvent.click(screen.getByRole("button", { name: "Tema Rosé" }));
    expect(rascunho().config.tema).toBe("rose");

    fireEvent.click(screen.getByRole("switch", { name: "Mostrar botão Admin no site" }));
    expect(rascunho().config.botaoAdmin).toBe(false);

    fireEvent.change(screen.getByLabelText("Localizar"), { target: { value: "amorzinho" } });
    fireEvent.change(screen.getByLabelText("Substituir por"), { target: { value: "meu bem" } });
    fireEvent.click(screen.getByRole("button", { name: "Substituir tudo" }));
    expect(JSON.stringify(rascunho())).not.toContain("amorzinho");
    expect(JSON.stringify(rascunho())).toContain("meu bem");
  });

  it("filtra o menu pela busca", () => {
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    fireEvent.change(screen.getByLabelText("Buscar seção"), { target: { value: "morcegos" } });
    expect(menu().getAllByRole("button")).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Buscar seção"), { target: { value: "zzzz" } });
    expect(screen.getByText("Nenhuma seção encontrada.")).toBeTruthy();
  });

  it("publica usando a API do GitHub e mostra o resumo das mudanças", async () => {
    const chamadas: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
        chamadas.push(`${init?.method ?? "GET"} ${String(url)}`);
        return init?.method === "PUT"
          ? new Response("{}", { status: 201 })
          : new Response("{}", { status: 404 });
      }),
    );
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    fireEvent.click(screen.getByRole("switch", { name: "Mostrar Quiz do casal no presente" }));
    fireEvent.click(menu().getByRole("button", { name: /Publicar e compartilhar/ }));
    expect(screen.getByText("Seções ligadas/desligadas")).toBeTruthy();

    const botao = screen.getByRole("button", { name: /Publicar agora/ }) as HTMLButtonElement;
    expect(botao.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Token do GitHub"), {
      target: { value: "github_pat_x" },
    });
    expect(botao.disabled).toBe(false);
    fireEvent.click(botao);
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/Pronto/));
    expect(chamadas.some((c) => c.startsWith("PUT") && c.includes("conteudo.json"))).toBe(true);
    expect(screen.getAllByText(/Tudo publicado/).length).toBeGreaterThan(0);
    vi.unstubAllGlobals();
  });

  it("mostra o erro quando o token não funciona", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 401 })),
    );
    window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
    abrir();
    fireEvent.click(menu().getByRole("button", { name: /Publicar e compartilhar/ }));
    fireEvent.change(screen.getByLabelText("Token do GitHub"), { target: { value: "ruim" } });
    fireEvent.click(screen.getByRole("button", { name: "Testar conexão" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/inválido/));
    vi.unstubAllGlobals();
  });
});

describe("Site: botão Admin e modo prévia", () => {
  it("mostra o botão Admin na tela da senha e leva para #admin", () => {
    render(
      <ConteudoProvider buscar={false}>
        <App />
      </ConteudoProvider>,
    );
    const link = screen.getByRole("link", { name: /Admin/ });
    expect(link.getAttribute("href")).toBe("#admin");
  });

  it("esconde o botão quando desligado nas configurações", () => {
    render(
      <ConteudoProvider
        buscar={false}
        inicial={{ ...PADRAO, config: { ...PADRAO.config, botaoAdmin: false } }}
      >
        <App />
      </ConteudoProvider>,
    );
    expect(screen.queryByRole("link", { name: /Admin/ })).toBeNull();
  });

  it("a prévia pula a senha e não mostra o botão Admin", () => {
    render(
      <ConteudoProvider buscar={false}>
        <App preview />
      </ConteudoProvider>,
    );
    expect(screen.queryByLabelText("Digite a nossa data")).toBeNull();
    expect(screen.queryByRole("link", { name: /Admin/ })).toBeNull();
    expect(document.getElementById("secao-abertura")).toBeTruthy();
    expect(document.getElementById("secao-album")).toBeTruthy();
  });

  it("a prévia recebe o conteúdo ao vivo por postMessage", async () => {
    render(
      <ConteudoProvider buscar={false} preview>
        <App preview />
      </ConteudoProvider>,
    );
    const novo = { ...PADRAO, textos: { ...PADRAO.textos, "abertura.linha1": "Olá, mundo" } };
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          data: { tipo: "conteudo", c: novo },
          origin: window.location.origin,
        }),
      );
    });
    await waitFor(() => expect(screen.getByText("Olá, mundo")).toBeTruthy());
  });

  it("a Raiz abre o login do estúdio quando o endereço tem #admin", async () => {
    window.location.hash = "#admin";
    render(<Raiz />);
    await waitFor(() => expect(screen.getByLabelText("Senha do admin")).toBeTruthy());
    window.location.hash = "";
  });
});
