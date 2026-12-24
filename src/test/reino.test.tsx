import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Regras, REGRAS_KEY } from "@/components/presente/Regras";
import { ConteudoProvider } from "@/lib/conteudoStore";
import { PADRAO } from "@/lib/padrao";
import { Reino } from "@/components/presente/Reino";
import { HISTORIA, NOME_PADRAO, REGRAS } from "@/lib/conteudo";
import { PERFIL_KEY, VESTIDOS, corDoVestido, nomeFinal, preencher } from "@/lib/reino";

afterEach(cleanup);
beforeEach(() => window.localStorage.clear());

const narracao = () => screen.getByTestId("narracao").textContent ?? "";

describe("lógica do reino", () => {
  it("usa o apelido padrão quando o nome está em branco", () => {
    expect(nomeFinal("   ")).toBe(NOME_PADRAO);
    expect(nomeFinal("  Maria ")).toBe("Maria");
  });

  it("limita nomes muito grandes", () => {
    expect(nomeFinal("a".repeat(60))).toHaveLength(24);
  });

  it("troca {nome} em todas as ocorrências", () => {
    expect(preencher("{nome} e {nome}", "Ana")).toBe("Ana e Ana");
  });

  it("cai no primeiro vestido se o índice for inválido", () => {
    expect(corDoVestido(99)).toBe(VESTIDOS[0]!.cor);
  });

  it("toda cena tem título e texto", () => {
    expect(HISTORIA).toHaveLength(5);
    HISTORIA.forEach((c) => {
      expect(c.titulo).toBeTruthy();
      expect(c.texto.length).toBeGreaterThan(20);
    });
  });
});

describe("Reino Encantado", () => {
  it("percorre a história inteira e dá para recomeçar", () => {
    // estilo ilustrado: aqui existe a escolha da cor do vestido
    render(
      <ConteudoProvider
        buscar={false}
        inicial={{ ...PADRAO, config: { ...PADRAO.config, estiloReino: "ilustrado" } }}
      >
        <Reino />
      </ConteudoProvider>,
    );

    fireEvent.change(screen.getByLabelText("Como se chama a princesa?"), {
      target: { value: "Maria" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Vestido Azul" }));
    fireEvent.click(screen.getByRole("button", { name: /Entrar no reino/ }));

    expect(narracao()).toContain("Maria");
    expect(JSON.parse(window.localStorage.getItem(PERFIL_KEY)!)).toEqual({
      nome: "Maria",
      vestido: 1,
    });

    // cena 2: vagalumes
    fireEvent.click(screen.getByRole("button", { name: /Próxima/ }));
    for (let i = 1; i <= 5; i++)
      fireEvent.click(screen.getByRole("button", { name: `Vagalume ${i}` }));
    expect(screen.getByText("✦ 5/5")).toBeTruthy();
    expect(narracao()).toContain("A trilha acendeu");

    // cena 3: valsa
    fireEvent.click(screen.getByRole("button", { name: /Próxima/ }));
    fireEvent.click(screen.getByRole("button", { name: "Girar a valsa" }));
    expect(screen.getByText("♫ 1")).toBeTruthy();
    expect(narracao()).toContain("Ninguém mais lembrava");

    // cena 4: pedidos
    fireEvent.click(screen.getByRole("button", { name: /Próxima/ }));
    const ceu = screen.getByRole("button", { name: /estrela cadente/ });
    for (let i = 0; i < 3; i++) fireEvent.click(ceu);
    expect(screen.getByText("★ 3/3")).toBeTruthy();
    expect(narracao()).toContain("O pedido da princesa");

    // cena 5: fogos e fim
    fireEvent.click(screen.getByRole("button", { name: /Próxima/ }));
    expect(screen.getByRole("button", { name: "Acender os fogos de artifício" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Próxima/ })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Recomeçar/ }));
    expect(screen.getByLabelText("Como se chama a princesa?")).toBeTruthy();
  });

  it("sem nome, a história usa o apelido padrão", () => {
    render(<Reino />);
    fireEvent.click(screen.getByRole("button", { name: /Entrar no reino/ }));
    expect(narracao()).toContain(NOME_PADRAO);
  });

  it("lembra do nome numa próxima visita", () => {
    window.localStorage.setItem(PERFIL_KEY, JSON.stringify({ nome: "Bia", vestido: 2 }));
    render(<Reino />);
    expect((screen.getByLabelText("Como se chama a princesa?") as HTMLInputElement).value).toBe(
      "Bia",
    );
  });

  it("o botão Voltar leva de volta ao ingresso", () => {
    render(<Reino />);
    fireEvent.click(screen.getByRole("button", { name: /Entrar no reino/ }));
    fireEvent.click(screen.getByRole("button", { name: /Voltar/ }));
    expect(screen.getByLabelText("Como se chama a princesa?")).toBeTruthy();
  });
});

describe("Regras do namoro", () => {
  it("só firma o acordo quando todas foram aceitas", () => {
    render(<Regras />);
    expect(screen.queryByText("ACORDO FIRMADO")).toBeNull();

    const botoes = screen.getAllByRole("button", { pressed: false });
    const regras = botoes.slice(0, REGRAS.length);
    regras.slice(0, -1).forEach((b) => fireEvent.click(b));
    expect(screen.queryByText("ACORDO FIRMADO")).toBeNull();
    expect(
      screen.getByText(`${REGRAS.length - 1} DE ${REGRAS.length} REGRAS ACEITAS`),
    ).toBeTruthy();

    fireEvent.click(regras[regras.length - 1]!);
    expect(screen.getByText("ACORDO FIRMADO")).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(REGRAS_KEY)!)).toHaveLength(REGRAS.length);
  });

  it("tocar de novo desfaz a concordância", () => {
    render(<Regras />);
    const primeira = screen.getAllByRole("button", { pressed: false })[0]!;
    fireEvent.click(primeira);
    expect(screen.getByText(`1 DE ${REGRAS.length} REGRAS ACEITAS`)).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { pressed: true })[0]!);
    expect(screen.getByText(`0 DE ${REGRAS.length} REGRAS ACEITAS`)).toBeTruthy();
  });

  it("lembra das regras aceitas", () => {
    window.localStorage.setItem(REGRAS_KEY, JSON.stringify(REGRAS.map((r) => r.id)));
    render(<Regras />);
    expect(screen.getByText("ACORDO FIRMADO")).toBeTruthy();
  });

  it("permite propor uma regra nova", () => {
    render(<Regras />);
    const propor = screen.getByRole("button", { name: "Propor regra" }) as HTMLButtonElement;
    expect(propor.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Sua regra nova"), {
      target: { value: "Toda sexta tem sobremesa" },
    });
    fireEvent.click(propor);
    const link = screen.getByRole("link", { name: /Enviar minha regra/ });
    expect(link.getAttribute("href")).toContain("wa.me/5522998338818");
  });
});
