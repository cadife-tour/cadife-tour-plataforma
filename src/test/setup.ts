import "@testing-library/jest-dom/vitest";
import { afterAll, vi } from "vitest";

// next/font só funciona dentro do compilador do Next; nos testes basta expor a variável.
vi.mock("next/font/google", () => ({
  Roboto: () => ({ variable: "font-roboto", className: "font-roboto" }),
  Bai_Jamjuree: () => ({ variable: "font-bai-jamjuree", className: "font-bai-jamjuree" }),
}));

afterAll(async () => {
  // GSAP owns process timers beyond a component's lifetime. Release them before
  // Vitest removes this file's window and requestAnimationFrame implementation.
  const { ScrollTrigger } = await import("gsap/ScrollTrigger");
  if (typeof ScrollTrigger.isTouch === "number") ScrollTrigger.disable(true, true);
  const { default: gsap } = await import("gsap");
  gsap.ticker?.sleep();
});

// Mock padrão seguro de matchMedia para ambiente jsdom de testes
if (typeof window !== "undefined") {
  // O LocaleProvider detecta o idioma do navegador e o jsdom anuncia en-US.
  // A suíte simula um visitante brasileiro; testes de detecção sobrescrevem isto.
  Object.defineProperty(window.navigator, "languages", {
    configurable: true,
    get: () => ["pt-BR"],
  });

  if (!window.matchMedia) {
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
        dispatchEvent: () => false,
      }),
    });
  }

  if (window.HTMLMediaElement) {
    window.HTMLMediaElement.prototype.play = () => Promise.resolve();
    window.HTMLMediaElement.prototype.pause = () => {};
  }
}
