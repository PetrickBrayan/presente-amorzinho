import "@testing-library/jest-dom/vitest";

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// jsdom não implementa reprodução de áudio/vídeo: silencia os avisos nos testes.
Object.defineProperty(HTMLMediaElement.prototype, "load", { configurable: true, value: () => {} });
Object.defineProperty(HTMLMediaElement.prototype, "pause", { configurable: true, value: () => {} });
Object.defineProperty(HTMLMediaElement.prototype, "play", {
  configurable: true,
  value: () => Promise.resolve(),
});
