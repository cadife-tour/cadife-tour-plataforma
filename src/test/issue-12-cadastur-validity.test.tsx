import { cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isCadasturValid } from "@/content/cadastur";
import { institutionalInfo } from "@/content/data";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";

const at = (iso: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(iso) });
const section = (
  <LocaleProvider initialLocale="pt">
    <AboutAndTrustSection />
  </LocaleProvider>
);

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Issue #12 — validade do Cadastur", () => {
  it.each([
    ["véspera", "2027-01-29T12:00:00-03:00", true],
    ["último minuto do vencimento em Brasília", "2027-01-30T23:59:00-03:00", true],
    ["dia seguinte em Brasília", "2027-01-31T00:00:00-03:00", false],
    ["já dia 31 em UTC, ainda 30 em Brasília", "2027-01-31T01:00:00Z", true],
  ])("%s", (_name, now, expected) => {
    expect(isCadasturValid("2027-01-30", new Date(now))).toBe(expected);
  });

  it.each([undefined, "", "30/01/2027", "2027-13-01"])("data %j não comprova validade", (value) => {
    expect(isCadasturValid(value, new Date("2026-12-08T12:00:00Z"))).toBe(false);
  });

  it("exibe o card enquanto válido", () => {
    at("2027-01-30T12:00:00-03:00");
    const { container } = render(section);
    expect(container.querySelector("#cadife-official-heading")).not.toBeNull();
  });

  it("retira card e selo no navegador depois do vencimento, sem novo build", () => {
    at("2027-01-31T12:00:00-03:00");
    // O HTML gerado no build ainda os contém: a retirada depende de JavaScript.
    expect(renderToString(section)).toContain("cadife-official-heading");

    const { container } = render(section);
    expect(container.querySelector("#cadife-official-heading")).toBeNull();
    expect(container.querySelector('img[src*="selo-cadastur"]')).toBeNull();
    expect(container.textContent).not.toContain(institutionalInfo.cadastur.providerName);
  });
});
