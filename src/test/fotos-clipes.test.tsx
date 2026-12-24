import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AdminApp } from "@/components/admin/AdminApp";
import { Clipe } from "@/components/presente/Clipe";
import { Reino } from "@/components/presente/Reino";
import { Vampira } from "@/components/presente/Vampira";
import { ConteudoProvider } from "@/lib/conteudoStore";
import { mesclar } from "@/lib/mesclar";
import {
  ALT_CASTELO,
  ALT_FOTOS_REINO,
  ALT_VAMPIRA,
  CLIPE_REINO,
  CLIPE_VAMPIRA,
  FOTO_CASTELO,
  FOTO_VAMPIRA,
  FOTOS_REINO,
  POSICAO_FOTOS_REINO,
} from "@/lib/midias";
import type { Conteudo } from "@/lib/modelo";
import { PADRAO } from "@/lib/padrao";

afterEach(cleanup);
beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

const com = (config: Partial<Conteudo["config"]>, ui: React.ReactNode) =>
  render(
    <ConteudoProvider
      buscar={false}
      inicial={{ ...PADRAO, config: { ...PADRAO.config, ...config } }}
    >
      {ui}
    </ConteudoProvider>,
  );

const narracao = () => screen.getByTestId("narracao").textContent ?? "";
const proxima = () => fireEvent.click(screen.getByRole("button", { name: /Próxima/ }));
const entrar = () => fireEvent.click(screen.getByRole("button", { name: /Entrar no reino/ }));

describe("módulo de mídias", () => {
  it("tem uma foto, um texto alternativo e um enquadramento para cada cena", () => {
    expect(FOTOS_REINO).toHaveLength(5);
    expect(ALT_FOTOS_REINO).toHaveLength(5);
    expect(POSICAO_FOTOS_REINO).toHaveLength(5);
    for (const f of FOTOS_REINO) expect(typeof f).toBe("string");
    expect(FOTOS_REINO[0]).toBe(FOTO_CASTELO);
    expect(FOTOS_REINO[4]).toBe(FOTO_CASTELO);
    expect(new Set(FOTOS_REINO).size).toBe(4);
  });

  it("tem os clipes e a foto da vampira", () => {
    expect(CLIPE_REINO.arquivo).toBe("reino-encantado.mp4");
    expect(CLIPE_VAMPIRA.arquivo).toBe("minha-vampira.mp4");
    expect(CLIPE_REINO.url).not.toBe(CLIPE_VAMPIRA.url);
    expect(typeof FOTO_VAMPIRA).toBe("string");
  });
});

describe("configuração do estilo", () => {
  it("o padrão é foto de cinema, com clipes ligados", () => {
    expect(PADRAO.config.estiloReino).toBe("foto");
    expect(PADRAO.config.estiloVampira).toBe("foto");
    expect(PADRAO.config.mostrarClipes).toBe(true);
  });

  it("um conteudo.json antigo ganha os valores novos", () => {
    const antigo = { config: { whatsapp: "123" } };
    const m = mesclar(antigo);
    expect(m.config.estiloReino).toBe("foto");
    expect(m.config.mostrarClipes).toBe(true);
    expect(m.config.whatsapp).toBe("123");
  });
});

describe("Reino Encantado em fotos", () => {
  it("o ingresso fica sobre a foto do castelo e não pergunta o vestido", () => {
    com({}, <Reino />);
    expect(screen.getByAltText(ALT_CASTELO)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Vestido/ })).toBeNull();
    expect(screen.getByLabelText("Como se chama a princesa?")).toBeTruthy();
  });

  it("cada cena mostra a sua foto, com enquadramento próprio", () => {
    com({}, <Reino />);
    entrar();
    for (let cena = 1; cena <= 5; cena++) {
      const img = screen.getByAltText(ALT_FOTOS_REINO[cena - 1]!) as HTMLImageElement;
      expect(img.getAttribute("src")).toBe(FOTOS_REINO[cena - 1]);
      expect(img.style.objectPosition).toBe(POSICAO_FOTOS_REINO[cena - 1]);
      if (cena < 5) proxima();
    }
  });

  it("as interações continuam funcionando por cima das fotos", () => {
    com({}, <Reino />);
    fireEvent.change(screen.getByLabelText("Como se chama a princesa?"), {
      target: { value: "Maria" },
    });
    entrar();
    expect(narracao()).toContain("Maria");

    // cena 2: cinco vagalumes diferentes acendem a trilha (clicar no mesmo não conta)
    proxima();
    fireEvent.click(screen.getByRole("button", { name: "Vagalume 1" }));
    expect(screen.getByText("✦ 1/5")).toBeTruthy();
    expect(narracao()).not.toContain("A trilha acendeu!");
    for (let i = 2; i <= 5; i++)
      fireEvent.click(screen.getByRole("button", { name: `Vagalume ${i}` }));
    expect(narracao()).toContain("A trilha acendeu!");

    // cena 3: a frase só aparece depois de girar o casal, e o clarão da valsa dispara
    proxima();
    expect(narracao()).not.toContain("Ninguém mais lembrava");
    expect(document.querySelector(".pulso-valsa")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Girar a valsa" }));
    expect(narracao()).toContain("Ninguém mais lembrava");
    expect(document.querySelector(".pulso-valsa")).not.toBeNull();

    // cena 4: só no terceiro pedido
    proxima();
    const ceu = screen.getByRole("button", { name: /estrela cadente/ });
    fireEvent.click(ceu);
    fireEvent.click(ceu);
    expect(narracao()).not.toContain("O pedido da princesa só ela sabe");
    fireEvent.click(ceu);
    expect(narracao()).toContain("O pedido da princesa só ela sabe");

    // cena 5: só no terceiro fogo
    proxima();
    const fogos = screen.getByRole("button", { name: "Acender os fogos de artifício" });
    fireEvent.pointerDown(fogos);
    fireEvent.pointerDown(fogos);
    expect(narracao()).not.toContain("E eles viveram felizes");
    fireEvent.pointerDown(fogos);
    expect(narracao()).toContain("E eles viveram felizes");
  });

  it("o brilho da trilha cresce a cada vagalume", () => {
    com({}, <Reino />);
    entrar();
    proxima();
    const brilho = () => document.querySelector<HTMLElement>(".brilho-trilha");
    expect(brilho()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Vagalume 1" }));
    expect(Number(brilho()!.style.opacity)).toBeCloseTo(0.2);
    for (let i = 2; i <= 5; i++)
      fireEvent.click(screen.getByRole("button", { name: `Vagalume ${i}` }));
    expect(Number(brilho()!.style.opacity)).toBeCloseTo(1);
  });

  it("no estilo ilustrado volta o desenho e a escolha do vestido", () => {
    com({ estiloReino: "ilustrado" }, <Reino />);
    expect(screen.queryByAltText(ALT_CASTELO)).toBeNull();
    expect(screen.getByRole("button", { name: "Vestido Azul" })).toBeTruthy();
    entrar();
    expect(screen.queryByAltText(ALT_FOTOS_REINO[0]!)).toBeNull();
  });
});

describe("Clipe de vídeo", () => {
  const abrir = () =>
    render(
      <Clipe titulo="Meu clipe" url="/video.mp4" poster="/capa.jpg" arquivo="meu-clipe.mp4" />,
    );

  it("abre numa janela, com poster e sem carregar o vídeo antes do play", () => {
    abrir();
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Assistir ao clipe/ }));
    const janela = screen.getByRole("dialog");
    const video = janela.querySelector("video")!;
    expect(video.getAttribute("src")).toBe("/video.mp4");
    expect(video.getAttribute("poster")).toBe("/capa.jpg");
    expect(video.getAttribute("preload")).toBe("none");
    expect(video.hasAttribute("controls")).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("tem o link de download com o nome do arquivo", () => {
    abrir();
    const link = screen.getByRole("link", { name: /Baixar clipe: Meu clipe$/ });
    expect(link.getAttribute("href")).toBe("/video.mp4");
    expect(link.getAttribute("download")).toBe("meu-clipe.mp4");
  });

  it("fecha com Esc, pelo botão e clicando fora, devolvendo a rolagem", () => {
    abrir();
    const gatilho = screen.getByRole("button", { name: /Assistir ao clipe/ });

    fireEvent.click(gatilho);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");

    fireEvent.click(gatilho);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Fechar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(gatilho);

    fireEvent.click(gatilho);
    fireEvent.click(screen.getByRole("dialog"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("avisa quando o vídeo não pode ser reproduzido", () => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name: /Assistir ao clipe/ }));
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.error(screen.getByRole("dialog").querySelector("video")!);
    expect(screen.getByRole("alert").textContent).toMatch(/baixar o clipe/);
  });
});

describe("Clipes no Reino e na vampira", () => {
  it("aparecem por padrão", () => {
    com({}, <Reino />);
    const reino = screen.getByRole("link", { name: /Baixar clipe: Reino Encantado: clipe/ });
    expect(reino.getAttribute("href")).toBe(CLIPE_REINO.url);
    cleanup();
    com({}, <Vampira />);
    const vamp = screen.getByRole("link", { name: /Baixar clipe: Minha vampira: clipe/ });
    expect(vamp.getAttribute("href")).toBe(CLIPE_VAMPIRA.url);
  });

  it("somem quando desligados nas configurações", () => {
    com({ mostrarClipes: false }, <Reino />);
    expect(screen.queryByRole("button", { name: /Assistir ao clipe/ })).toBeNull();
    cleanup();
    com({ mostrarClipes: false }, <Vampira />);
    expect(screen.queryByRole("button", { name: /Assistir ao clipe/ })).toBeNull();
  });
});

describe("Minha vampira", () => {
  it("usa a foto de fundo e esconde a lua e o casarão desenhados", () => {
    const { container } = com({}, <Vampira />);
    const img = screen.getByAltText(ALT_VAMPIRA);
    expect(img.getAttribute("src")).toBe(FOTO_VAMPIRA);
    expect(container.querySelector(".vampire-shade")).not.toBeNull();
    expect(container.querySelector(".lua-sangue")).toBeNull();
  });

  it("no estilo ilustrado volta a lua de sangue e some a foto", () => {
    const { container } = com({ estiloVampira: "ilustrado" }, <Vampira />);
    expect(screen.queryByAltText(ALT_VAMPIRA)).toBeNull();
    expect(container.querySelector(".lua-sangue")).not.toBeNull();
    expect(container.querySelector(".vampire-shade")).toBeNull();
  });

  it("a revoada tem 12 morcegos com anatomia e cada um sai ao terminar o voo", () => {
    const { container } = com({}, <Vampira />);
    expect(container.querySelectorAll(".bat-flight")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: /Transformar-se em morcegos/ }));

    const morcegos = container.querySelectorAll<HTMLElement>(".bat-flight");
    expect(morcegos).toHaveLength(12);
    // tamanhos e velocidades diferentes = profundidade
    expect(new Set([...morcegos].map((m) => m.style.width)).size).toBe(4);
    expect(new Set([...morcegos].map((m) => m.style.getPropertyValue("--bat-duration"))).size).toBe(
      3,
    );
    // asas dos dois lados em cada morcego
    for (const m of morcegos) expect(m.querySelectorAll(".bat-wing")).toHaveLength(2);

    fireEvent.animationEnd(morcegos[0]!);
    expect(container.querySelectorAll(".bat-flight")).toHaveLength(11);
  });

  it("dois cliques somam duas revoadas sem repetir identificadores", () => {
    const { container } = com({}, <Vampira />);
    const botao = screen.getByRole("button", { name: /Transformar-se em morcegos/ });
    fireEvent.click(botao);
    fireEvent.click(botao);
    expect(container.querySelectorAll(".bat-flight")).toHaveLength(24);
  });

  it("sela o pacto segurando Enter por 1,8 segundo", () => {
    vi.useFakeTimers();
    com({}, <Vampira />);
    const selo = screen.getByRole("progressbar", { name: /Segure para selar/ });
    fireEvent.keyDown(selo, { key: "Enter" });
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("progressbar", { name: "Pacto selado" })).toBeTruthy();
    vi.useRealTimers();
  });

  it("soltar a tecla antes do fim cancela o pacto", () => {
    vi.useFakeTimers();
    com({}, <Vampira />);
    const selo = screen.getByRole("progressbar", { name: /Segure para selar/ });
    fireEvent.keyDown(selo, { key: "Enter" });
    act(() => vi.advanceTimersByTime(900));
    fireEvent.keyUp(selo, { key: "Enter" });
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.queryByRole("progressbar", { name: "Pacto selado" })).toBeNull();
    expect(screen.queryByText(/Pacto selado\. Que a eternidade/)).toBeNull();
    vi.useRealTimers();
  });
});

describe("Admin: opções de estilo e clipes", () => {
  const abrirAdmin = () => {
    window.sessionStorage.setItem("admin_sessao", "1");
    render(
      <ConteudoProvider buscar={false}>
        <AdminApp />
      </ConteudoProvider>,
    );
  };
  const menu = () => within(screen.getByRole("navigation", { name: "Seções do presente" }));
  const rascunho = () => JSON.parse(window.localStorage.getItem("conteudo_rascunho")!);

  it("o Reino Encantado tem estilo e clipes nas opções da seção", () => {
    abrirAdmin();
    fireEvent.click(menu().getByRole("button", { name: /Reino Encantado/ }));
    expect(screen.getByText("Opções da seção")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Estilo das cenas do Reino Encantado"), {
      target: { value: "ilustrado" },
    });
    expect(rascunho().config.estiloReino).toBe("ilustrado");

    fireEvent.click(
      screen.getByLabelText("Mostrar os clipes de vídeo (Reino Encantado e vampira)"),
    );
    expect(rascunho().config.mostrarClipes).toBe(false);
  });

  it("a vampira tem o estilo próprio", () => {
    abrirAdmin();
    fireEvent.click(menu().getByRole("button", { name: /Noite eterna/ }));
    fireEvent.change(screen.getByLabelText("Estilo da seção da vampira"), {
      target: { value: "ilustrado" },
    });
    expect(rascunho().config.estiloVampira).toBe("ilustrado");
  });
});
