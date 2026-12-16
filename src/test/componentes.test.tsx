import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Pergunta } from "@/components/presente/Pergunta";
import { PinGate } from "@/components/presente/PinGate";
import { MENSAGENS_NAO } from "@/lib/presente";

afterEach(cleanup);

describe("PinGate", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("mostra erro com a data errada e não entra", () => {
    const onEntrar = vi.fn();
    render(<PinGate onEntrar={onEntrar} />);

    fireEvent.change(screen.getByLabelText("Digite a nossa data"), {
      target: { value: "01012020" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(screen.getByRole("alert").textContent).toContain("Essa não é a nossa data");
    act(() => vi.advanceTimersByTime(2000));
    expect(onEntrar).not.toHaveBeenCalled();
  });

  it("entra com a data certa (uma única vez, mesmo com clique duplo)", () => {
    const onEntrar = vi.fn();
    render(<PinGate onEntrar={onEntrar} />);

    fireEvent.change(screen.getByLabelText("Digite a nossa data"), {
      target: { value: "05/09/2025" },
    });
    const entrar = screen.getByRole("button", { name: "Entrar" });
    fireEvent.click(entrar);
    fireEvent.click(entrar);
    act(() => vi.advanceTimersByTime(1000));

    expect(onEntrar).toHaveBeenCalledTimes(1);
  });
});

describe("Pergunta", () => {
  it("o botão Sim responde", () => {
    const onSim = vi.fn();
    render(<Pergunta respondeu={false} onSim={onSim} />);
    fireEvent.click(screen.getByRole("button", { name: /Sim, para sempre/ }));
    expect(onSim).toHaveBeenCalledTimes(1);
  });

  it("o botão Não foge a cada clique e some depois das mensagens", () => {
    render(<Pergunta respondeu={false} onSim={() => {}} />);

    for (let i = 0; i < MENSAGENS_NAO.length; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Não" }));
      expect(screen.getByText(MENSAGENS_NAO[i]!)).toBeTruthy();
    }
    fireEvent.click(screen.getByRole("button", { name: "Não" }));
    expect(screen.queryByRole("button", { name: "Não" })).toBeNull();
  });

  it("no toque (pointerenter não-mouse) não conta tentativa extra", () => {
    render(<Pergunta respondeu={false} onSim={() => {}} />);
    const nao = screen.getByRole("button", { name: "Não" });
    fireEvent.pointerEnter(nao, { pointerType: "touch" });
    expect(screen.queryByText(MENSAGENS_NAO[0]!)).toBeNull();
    fireEvent.click(nao);
    expect(screen.getByText(MENSAGENS_NAO[0]!)).toBeTruthy();
  });
});
