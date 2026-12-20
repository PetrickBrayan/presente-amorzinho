import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Album, FAVORITAS_KEY } from "@/components/presente/Album";
import { Capsulas, CAPSULAS_KEY } from "@/components/presente/Capsulas";
import { Mapa, MAPA_KEY } from "@/components/presente/Mapa";
import { Playlist } from "@/components/presente/Playlist";
import { Quiz, QUIZ_KEY } from "@/components/presente/Quiz";
import { Cupons, CUPONS_KEY } from "@/components/presente/Vales";
import { Vampira, PACTO_KEY } from "@/components/presente/Vampira";
import { ConteudoProvider } from "@/lib/conteudoStore";
import type { Conteudo } from "@/lib/modelo";
import { PADRAO } from "@/lib/padrao";
import {
  inclinacao,
  opcoesDaPergunta,
  percentual,
  pontosDaRota,
  resultadoDoQuiz,
  situacaoCapsula,
  textoFalta,
} from "@/lib/novas";

afterEach(cleanup);
beforeEach(() => window.localStorage.clear());

const com = (parte: Partial<Conteudo>, ui: React.ReactNode) =>
  render(
    <ConteudoProvider buscar={false} inicial={{ ...PADRAO, ...parte }}>
      {ui}
    </ConteudoProvider>,
  );

describe("cápsula do tempo (lógica)", () => {
  const agora = new Date(2026, 11, 20, 12, 0, 0);

  it("fica trancada antes da data e conta os dias", () => {
    const s = situacaoCapsula("2026-12-25", agora);
    expect(s.aberta).toBe(false);
    expect(s.dias).toBe(4);
    expect(textoFalta(s)).toBe("Abre em 4 dias");
  });

  it("abre à meia-noite do dia marcado", () => {
    expect(situacaoCapsula("2026-12-25", new Date(2026, 11, 25, 0, 0, 0)).aberta).toBe(true);
    expect(situacaoCapsula("2026-12-25", new Date(2026, 11, 24, 23, 59, 0)).aberta).toBe(false);
  });

  it("data inválida nunca abre", () => {
    expect(situacaoCapsula("quando der", agora).aberta).toBe(false);
  });

  it("mostra horas quando falta menos de um dia", () => {
    expect(textoFalta(situacaoCapsula("2026-12-21", agora))).toBe("Abre em 12 h 0 min");
  });
});

describe("quiz (lógica)", () => {
  it("calcula a porcentagem", () => {
    expect(percentual(3, 5)).toBe(60);
    expect(percentual(0, 0)).toBe(0);
  });

  it("escolhe o resultado de maior mínimo alcançado", () => {
    expect(resultadoDoQuiz(PADRAO.resultados, 100)?.id).toBe("r4");
    expect(resultadoDoQuiz(PADRAO.resultados, 85)?.id).toBe("r3");
    expect(resultadoDoQuiz(PADRAO.resultados, 10)?.id).toBe("r1");
  });

  it("ignora alternativas vazias", () => {
    const p = { ...PADRAO.perguntas[0]!, c: "", d: "" };
    expect(opcoesDaPergunta(p).map((o) => o.chave)).toEqual(["a", "b"]);
  });
});

describe("álbum e mapa (lógica)", () => {
  it("a inclinação é estável e limitada", () => {
    expect(inclinacao("abc")).toBe(inclinacao("abc"));
    for (const id of ["a", "b", "foto-9", "zzz"]) {
      expect(Math.abs(inclinacao(id, 3))).toBeLessThanOrEqual(5);
    }
  });

  it("a rota segue a ordem e limita as coordenadas", () => {
    const rota = pontosDaRota([
      { id: "1", emoji: "", nome: "", data: "", historia: "", x: 50, y: 50 },
      { id: "2", emoji: "", nome: "", data: "", historia: "", x: 150, y: -10 },
    ]);
    expect(rota).toEqual([
      { x: 200, y: 250 },
      { x: 400, y: 0 },
    ]);
  });
});

describe("Quiz", () => {
  it("joga até o fim e guarda o melhor resultado", () => {
    com({}, <Quiz />);
    for (const p of PADRAO.perguntas) {
      const certa = p[p.correta];
      fireEvent.click(
        screen.getByRole("button", {
          name: new RegExp(certa.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
        }),
      );
      fireEvent.click(screen.getByRole("button", { name: /Próxima|Ver resultado/ }));
    }
    expect(screen.getByText("5/5")).toBeTruthy();
    expect(screen.getByText("Nota máxima ♡")).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(QUIZ_KEY)!)).toBe(100);
    fireEvent.click(screen.getByRole("button", { name: /Jogar de novo/ }));
    expect(screen.getByText(/Pergunta 1 de 5/)).toBeTruthy();
  });

  it("mostra a explicação e não deixa responder duas vezes", () => {
    com({}, <Quiz />);
    fireEvent.click(screen.getByRole("button", { name: /05\/10\/2025/ }));
    expect(screen.getByText(/Não foi dessa vez/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /05\/09\/2025/ }));
    expect(screen.getByText("✓ 0")).toBeTruthy();
  });

  it("some quando não há perguntas", () => {
    const { container } = com({ perguntas: [] }, <Quiz />);
    expect(container.textContent).toBe("");
  });
});

describe("Cápsulas", () => {
  const agora = new Date(2026, 11, 26, 9, 0, 0);

  it("abre só as cartas cuja data chegou", () => {
    com({}, <Capsulas agora={agora} />);
    expect(screen.getAllByText("Carta trancada")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: /Feliz Natal/ }));
    expect(screen.getByText(/maior presente já está comigo/)).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(CAPSULAS_KEY)!)).toEqual(["cp1"]);
  });

  it("carta trancada não revela o texto", () => {
    com({}, <Capsulas agora={agora} />);
    fireEvent.click(screen.getAllByRole("button", { name: /Carta trancada/ })[0]!);
    expect(screen.queryByText(/o ano que eu desejo tanto/)).toBeNull();
  });
});

describe("Cupons", () => {
  it("usa o cupom e guarda", () => {
    com({}, <Cupons />);
    fireEvent.click(screen.getAllByRole("button", { name: /Usar cupom/ })[0]!);
    expect(screen.getAllByText("USADO")).toHaveLength(1);
    expect(JSON.parse(window.localStorage.getItem(CUPONS_KEY)!)).toEqual(["q1"]);
  });
});

describe("Playlist", () => {
  it("toca a faixa ligada à música", () => {
    const aoTocar = vi.fn();
    com({}, <Playlist faixaAtual={0} tocando={false} onTocar={aoTocar} />);
    fireEvent.click(screen.getAllByRole("button", { name: /Tocar na vitrola/ })[2]!);
    expect(aoTocar).toHaveBeenCalledWith(2);
  });

  it("mostra o link externo quando existe", () => {
    com(
      {
        musicas: [
          {
            id: "x",
            titulo: "Nossa",
            artista: "",
            historia: "h",
            faixaId: "",
            link: "https://exemplo.com",
          },
        ],
      },
      <Playlist faixaAtual={0} tocando={false} onTocar={() => {}} />,
    );
    expect(screen.getByRole("link", { name: /Ouvir/ }).getAttribute("href")).toBe(
      "https://exemplo.com",
    );
    expect(screen.queryByRole("button", { name: /Tocar na vitrola/ })).toBeNull();
  });
});

describe("Álbum", () => {
  const fotos = [
    {
      id: "f1",
      src: "data:image/jpeg;base64,AAAA",
      legenda: "Primeira",
      data: "2025-09-05",
      verso: "Atrás da primeira",
    },
    { id: "f2", src: "data:image/jpeg;base64,BBBB", legenda: "Segunda", data: "", verso: "" },
  ];

  it("vira a foto, favorita e amplia com navegação", () => {
    com({ fotos }, <Album />);
    const virar = screen.getByRole("button", { name: /Virar a foto: Primeira/ });
    expect(virar.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(virar);
    expect(virar.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getAllByRole("button", { name: "Favoritar" })[0]!);
    expect(JSON.parse(window.localStorage.getItem(FAVORITAS_KEY)!)).toEqual(["f1"]);
    expect(screen.getByText(/1 FAVORITA/)).toBeTruthy();

    fireEvent.click(screen.getAllByRole("button", { name: "Ampliar foto" })[0]!);
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("2 / 2")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("não aparece sem fotos", () => {
    const { container } = com({ fotos: [] }, <Album />);
    expect(container.textContent).toBe("");
  });
});

describe("Mapa", () => {
  it("abre a história do lugar e conta os descobertos", () => {
    com(
      {
        lugares: [
          {
            id: "l1",
            emoji: "☕",
            nome: "Café",
            data: "2025-09-05",
            historia: "Onde tudo começou",
            x: 30,
            y: 40,
          },
          { id: "l2", emoji: "🌴", nome: "Praia", data: "", historia: "O mar", x: 70, y: 60 },
        ],
      },
      <Mapa />,
    );
    expect(screen.getByText("0 DE 2 LUGARES DESCOBERTOS")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Café" }));
    expect(screen.getByText("Onde tudo começou")).toBeTruthy();
    expect(screen.getByText("1 DE 2 LUGARES DESCOBERTOS")).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(MAPA_KEY)!)).toEqual(["l1"]);
  });
});

describe("Vampira", () => {
  it("transforma em morcegos e revela a frase", () => {
    com({}, <Vampira />);
    expect(screen.queryByText(/Pode virar morcego/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Transformar-se em morcegos/ }));
    expect(screen.getByText(/Pode virar morcego/)).toBeTruthy();
  });

  it("sela o pacto segurando o selo", () => {
    vi.useFakeTimers();
    com({}, <Vampira />);
    const selo = screen.getByRole("progressbar", { name: /Segure para selar/ });
    fireEvent.pointerDown(selo);
    act(() => vi.advanceTimersByTime(2200));
    expect(screen.getByText(/Pacto selado/)).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(PACTO_KEY)!)).toBe(true);
    vi.useRealTimers();
  });

  it("soltar antes do fim não sela", () => {
    vi.useFakeTimers();
    com({}, <Vampira />);
    const selo = screen.getByRole("progressbar", { name: /Segure para selar/ });
    fireEvent.pointerDown(selo);
    act(() => vi.advanceTimersByTime(600));
    fireEvent.pointerUp(selo);
    act(() => vi.advanceTimersByTime(3000));
    expect(window.localStorage.getItem(PACTO_KEY)).toBeNull();
    vi.useRealTimers();
  });

  it("vira as páginas do diário", () => {
    com({}, <Vampira />);
    expect(screen.getByText(/Página 1 de 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(screen.getByText(/Dizem que vampiros não têm reflexo/)).toBeTruthy();
  });
});
