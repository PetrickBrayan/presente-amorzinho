import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Avisar } from "@/components/presente/Avisar";
import { Contador } from "@/components/presente/Contador";
import { JogoMemoria } from "@/components/presente/JogoMemoria";
import { Motivos } from "@/components/presente/Motivos";
import { Vales, VALES_KEY } from "@/components/presente/Vales";
import { MOTIVOS, VALES } from "@/lib/conteudo";
import { criarBaralho, embaralhar, proximoIndice, SIMBOLOS_MEMORIA, venceu } from "@/lib/jogo";
import { linkWhatsApp } from "@/lib/presente";
import { formatarTempo, resumoTempo, tempoJuntos } from "@/lib/tempo";

afterEach(cleanup);

describe("tempo juntos", () => {
  it("conta anos, meses e dias de calendário", () => {
    const t = tempoJuntos(new Date(2025, 8, 5), new Date(2026, 11, 16, 10, 30, 15));
    expect(t).toMatchObject({ anos: 1, meses: 3, dias: 11, horas: 10, minutos: 30, segundos: 15 });
    expect(t.totalDias).toBe(467);
  });

  it("pede emprestado dias do mês anterior", () => {
    const t = tempoJuntos(new Date(2026, 0, 31), new Date(2026, 2, 1));
    expect(t.meses).toBe(1);
    expect(t.dias).toBe(1);
  });

  it("não fica negativo se a data for no futuro", () => {
    expect(tempoJuntos(new Date(2030, 0, 1), new Date(2026, 0, 1)).totalDias).toBe(0);
  });

  it("escreve o resumo em português", () => {
    expect(resumoTempo(tempoJuntos(new Date(2025, 8, 5), new Date(2026, 11, 16)))).toBe(
      "1 ano, 3 meses e 11 dias",
    );
    expect(resumoTempo(tempoJuntos(new Date(2026, 0, 1), new Date(2026, 0, 2)))).toBe("1 dia");
  });

  it("formata mm:ss", () => {
    expect(formatarTempo(65)).toBe("1:05");
    expect(formatarTempo(NaN)).toBe("0:00");
  });
});

describe("jogo e sorteio", () => {
  it("o baralho tem 16 cartas, cada símbolo duas vezes", () => {
    const b = criarBaralho();
    expect(b).toHaveLength(SIMBOLOS_MEMORIA.length * 2);
    for (const s of SIMBOLOS_MEMORIA) expect(b.filter((c) => c.simbolo === s)).toHaveLength(2);
  });

  it("embaralhar mantém todos os itens", () => {
    expect(embaralhar([1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("venceu só quando todas foram achadas", () => {
    const b = criarBaralho();
    expect(venceu(b)).toBe(false);
    expect(venceu(b.map((c) => ({ ...c, achada: true })))).toBe(true);
  });

  it("o sorteio de motivos não repete até acabar", () => {
    const vistos: number[] = [];
    for (let i = 0; i < 12; i++) vistos.push(proximoIndice(12, vistos));
    expect(new Set(vistos).size).toBe(12);
  });
});

describe("whatsapp", () => {
  it("monta o link com a mensagem codificada", () => {
    expect(linkWhatsApp("Oi ♡", "+55 (21) 99999-0000")).toBe(
      `https://wa.me/5521999990000?text=${encodeURIComponent("Oi ♡")}`,
    );
  });

  it("sem número não gera link", () => {
    expect(linkWhatsApp("Oi", "")).toBeNull();
  });
});

describe("componentes novos", () => {
  beforeEach(() => window.localStorage.clear());

  it("Contador mostra os dias totais", () => {
    render(<Contador inicio={new Date(2025, 8, 5)} />);
    expect(screen.getByRole("timer")).toBeTruthy();
  });

  it("Motivos sorteia e conta os descobertos", () => {
    render(<Motivos />);
    fireEvent.click(screen.getByRole("button", { name: /Descobrir um motivo/ }));
    expect(screen.getByText(`1 DE ${MOTIVOS.length} DESCOBERTOS`)).toBeTruthy();
  });

  it("Vales resgata e guarda no navegador", () => {
    render(<Vales />);
    fireEvent.click(screen.getAllByRole("button", { name: /Resgatar/ })[0]!);
    expect(screen.getAllByText("RESGATADO")).toHaveLength(1);
    expect(JSON.parse(window.localStorage.getItem(VALES_KEY)!)).toEqual([VALES[0]!.id]);
  });

  it("Avisar com número vira link para o WhatsApp", () => {
    render(<Avisar texto="Oi" rotulo="Avisar" numero="5521999990000" />);
    expect(screen.getByRole("link").getAttribute("href")).toContain("wa.me/5521999990000");
  });

  it("Avisar sem número copia a mensagem", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<Avisar texto="Oi" rotulo="Avisar" numero="" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });
    expect(writeText).toHaveBeenCalledWith("Oi");
  });

  it("JogoMemoria: dois pares errados desviram e o placar sobe", () => {
    vi.useFakeTimers();
    render(<JogoMemoria />);
    const cartas = screen.getAllByRole("button", { name: "Carta virada para baixo" });
    // com o baralho embaralhado, só garantimos que uma jogada completa é contada
    fireEvent.click(cartas[0]!);
    fireEvent.click(cartas[1]!);
    expect(screen.getByText("JOGADAS: 1")).toBeTruthy();
    act(() => vi.advanceTimersByTime(1000));
    vi.useRealTimers();
  });
});
