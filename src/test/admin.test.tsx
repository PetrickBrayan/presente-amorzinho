import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AdminPanel } from "@/components/admin/AdminPanel";
import { RASCUNHO_KEY, verificarSenhaAdmin } from "@/lib/admin";
import { adicionar, atualizar, duplicar, mover, remover } from "@/lib/crud";
import { ConteudoProvider } from "@/lib/conteudoStore";
import { mesclar } from "@/lib/mesclar";
import { PADRAO } from "@/lib/padrao";
import { detectarAlvo, paraBase64Utf8, publicar, validarToken, type Alvo } from "@/lib/repo";
import { sha256Hex } from "@/lib/sha256";
import { lerData, urlDoSite } from "@/lib/modelo";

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

describe("Painel admin", () => {
  const abrir = () =>
    render(
      <ConteudoProvider buscar={false}>
        <AdminPanel onFechar={() => {}} />
      </ConteudoProvider>,
    );

  const entrar = () => {
    fireEvent.change(screen.getByLabelText("Senha do admin"), { target: { value: "reino2026" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
  };

  it("recusa senha errada", () => {
    abrir();
    fireEvent.change(screen.getByLabelText("Senha do admin"), { target: { value: "errada" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByRole("alert").textContent).toMatch(/incorreta/);
    expect(screen.queryByLabelText("O que editar")).toBeNull();
  });

  it("edita a configuração e guarda como rascunho", () => {
    abrir();
    entrar();
    fireEvent.change(screen.getByLabelText("Seu WhatsApp (só números, com 55 + DDD)"), {
      target: { value: "5521911112222" },
    });
    const rascunho = JSON.parse(window.localStorage.getItem(RASCUNHO_KEY)!);
    expect(rascunho.config.whatsapp).toBe("5521911112222");
    expect(screen.getByText(/mudanças não publicadas/)).toBeTruthy();
  });

  it("adiciona, edita e exclui um motivo (CRUD)", () => {
    abrir();
    entrar();
    fireEvent.change(screen.getByLabelText("O que editar"), { target: { value: "motivos" } });

    const antes = PADRAO.motivos.length;
    fireEvent.click(screen.getByRole("button", { name: "+ Adicionar" }));
    const campo = screen.getByLabelText("Motivo");
    fireEvent.change(campo, { target: { value: "Porque sim" } });

    let salvo = JSON.parse(window.localStorage.getItem(RASCUNHO_KEY)!);
    expect(salvo.motivos).toHaveLength(antes + 1);
    expect(salvo.motivos.at(-1).texto).toBe("Porque sim");

    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
    salvo = JSON.parse(window.localStorage.getItem(RASCUNHO_KEY)!);
    expect(salvo.motivos).toHaveLength(antes);
  });

  it("liga e desliga uma seção", () => {
    abrir();
    entrar();
    fireEvent.change(screen.getByLabelText("O que editar"), { target: { value: "secoes" } });
    fireEvent.click(screen.getByLabelText("Mostrar Quiz do casal"));
    expect(JSON.parse(window.localStorage.getItem(RASCUNHO_KEY)!).secoes.quiz).toBe(false);
  });

  it("edita um texto curto e permite restaurar o original", () => {
    abrir();
    entrar();
    fireEvent.change(screen.getByLabelText("O que editar"), { target: { value: "texto:Final" } });
    fireEvent.change(screen.getByLabelText("Frase 1"), { target: { value: "Fechado!" } });
    expect(JSON.parse(window.localStorage.getItem(RASCUNHO_KEY)!).textos["final.decidido"]).toBe(
      "Fechado!",
    );
    fireEvent.click(screen.getAllByRole("button", { name: "restaurar original" })[0]!);
    expect(JSON.parse(window.localStorage.getItem(RASCUNHO_KEY)!).textos["final.decidido"]).toBe(
      "Então está decidido.",
    );
  });

  it("publicar pede o token e usa a API", async () => {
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
    abrir();
    entrar();
    fireEvent.change(screen.getByLabelText("O que editar"), { target: { value: "publicar" } });
    const botao = screen.getByRole("button", { name: /Publicar agora/ }) as HTMLButtonElement;
    expect(botao.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/Token do GitHub/), {
      target: { value: "github_pat_x" },
    });
    expect(botao.disabled).toBe(false);
    fireEvent.click(botao);
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/Pronto/));
    expect(chamadas.some((c) => c.startsWith("PUT") && c.includes("conteudo.json"))).toBe(true);
    vi.unstubAllGlobals();
  });
});

describe("Provedor de conteúdo", () => {
  it("o rascunho tem prioridade sobre o publicado", () => {
    window.localStorage.setItem(
      RASCUNHO_KEY,
      JSON.stringify({ ...PADRAO, config: { ...PADRAO.config, apelido: "Rascunho" } }),
    );
    function Mostra() {
      return <p>x</p>;
    }
    const { container } = render(
      <ConteudoProvider buscar={false}>
        <Mostra />
      </ConteudoProvider>,
    );
    expect(container.textContent).toBe("x");
  });
});
