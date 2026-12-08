import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as analytics from "@/core/analytics";
import { detectBrowserLocale, LocaleProvider, useLocale } from "@/core/i18n/LocaleContext";
import { LanguageSelector } from "@/shared/ui/LanguageSelector/LanguageSelector";

const browser = (...languages: string[]) =>
  vi.spyOn(window.navigator, "languages", "get").mockReturnValue(languages);

const Probe = () => <p data-testid="locale">{useLocale().locale}</p>;

const renderApp = () =>
  render(
    <LocaleProvider>
      <LanguageSelector />
      <Probe />
    </LocaleProvider>
  );

const shown = () => screen.getByTestId("locale").textContent;

const choose = (name: RegExp) => {
  fireEvent.click(screen.getByRole("button", { expanded: false }));
  fireEvent.click(screen.getByRole("option", { name }));
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("Issue #12 — idioma automático (RF-002)", () => {
  it.each([
    [["pt-BR"], "pt"],
    [["pt-PT"], "pt"],
    [["en-US"], "en"],
    [["en-GB"], "en"],
    [["es-ES"], "es"],
    [["es-AR"], "es"],
    [["es-MX"], "es"],
    [["ES-mx"], "es"],
    [["fr-FR", "de-DE", "es-CO"], "es"],
    [["fr-FR", "ja-JP"], "pt"],
  ])("primeiro acesso com %j → %s", (languages, expected) => {
    browser(...languages);
    renderApp();
    expect(shown()).toBe(expected);
    expect(document.documentElement.lang).toBe(expected === "pt" ? "pt-BR" : expected);
  });

  it("usa navigator.language quando a lista está vazia", () => {
    expect(detectBrowserLocale([], "en-GB")).toBe("en");
    expect(detectBrowserLocale(undefined, undefined)).toBe("pt");
  });

  it("não grava a detecção nem dispara analytics de troca manual", () => {
    const track = vi.spyOn(analytics, "trackEvent");
    browser("en-US");
    renderApp();
    expect(localStorage.getItem("cadife_locale")).toBeNull();
    expect(track).not.toHaveBeenCalled();
  });

  it("preferência salva vence o navegador; valor inválido é ignorado", () => {
    browser("en-US");
    localStorage.setItem("cadife_locale", "es");
    renderApp();
    expect(shown()).toBe("es");
    cleanup();

    localStorage.setItem("cadife_locale", "fr");
    renderApp();
    expect(shown()).toBe("en");
  });

  it("troca manual é salva e sobrevive a um novo carregamento", () => {
    browser("en-US");
    renderApp();
    choose(/Español/);
    expect(localStorage.getItem("cadife_locale")).toBe("es");
    cleanup();
    renderApp();
    expect(shown()).toBe("es");
  });

  it("confirmar o idioma detectado também salva a escolha, sem evento de troca", () => {
    const track = vi.spyOn(analytics, "trackEvent");
    browser("en-US");
    renderApp();
    choose(/English/);
    expect(localStorage.getItem("cadife_locale")).toBe("en");
    expect(track).not.toHaveBeenCalled();
  });

  it("funciona com o storage bloqueado", () => {
    const blocked = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    browser("es-AR");
    renderApp();
    expect(shown()).toBe("es");
    choose(/English/);
    expect(shown()).toBe("en");
  });

  it("o HTML do servidor permanece em português", () => {
    browser("en-US");
    expect(
      renderToString(
        <LocaleProvider>
          <Probe />
        </LocaleProvider>
      )
    ).toContain(">pt<");
  });
});
