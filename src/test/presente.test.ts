import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  ASSETS_BASE,
  FAIXAS,
  MENSAGENS_NAO,
  lerAssinatura,
  salvarAssinatura,
  urlFaixa,
  verificarPin,
} from "@/lib/presente";

describe("senha do presente", () => {
  it("abre com a nossa data 05092025", () => {
    expect(verificarPin("05092025")).toBe(true);
  });

  it("aceita a data escrita com barras", () => {
    expect(verificarPin("05/09/2025")).toBe(true);
  });

  it("recusa outra data", () => {
    expect(verificarPin("05092024")).toBe(false);
  });

  it("recusa vazio e datas incompletas ou com dígitos a mais", () => {
    expect(verificarPin("")).toBe(false);
    expect(verificarPin("0509")).toBe(false);
    expect(verificarPin("050920250")).toBe(false);
  });
});

describe("faixas", () => {
  it("monta a URL com os espaços codificados", () => {
    const f = FAIXAS.find((x) => x.arquivo === "Video Games.mp3")!;
    expect(urlFaixa(f)).toBe(`${ASSETS_BASE}Video%20Games.mp3`);
    expect(urlFaixa(f)).toContain("Video%20Games.mp3");
  });

  it("tem as quatro músicas, sem repetir arquivo", () => {
    expect(FAIXAS).toHaveLength(4);
    expect(new Set(FAIXAS.map((f) => f.arquivo)).size).toBe(4);
  });
});

describe("mensagens do botão Não", () => {
  it("tem pelo menos uma mensagem", () => {
    expect(MENSAGENS_NAO.length).toBeGreaterThan(0);
  });
});

describe("assinatura", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("salva e lê o nome", () => {
    salvarAssinatura("Maria");
    expect(lerAssinatura()).toBe("Maria");
  });

  it("não quebra quando o armazenamento está bloqueado", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    expect(() => salvarAssinatura("Maria")).not.toThrow();
    expect(lerAssinatura()).toBeNull();
  });
});
