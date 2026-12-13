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
  const check = (from: string | undefined, until: string | undefined, now: string) =>
    isCadasturValid(from, until, new Date(now));
  const F = "2025-01-30";
  const U = "2027-01-30";

  it.each([
    ["dia anterior ao início", "2025-01-29T23:59:59-03:00", false],
    ["primeiro dia", "2025-01-30T00:00:00-03:00", true],
    ["dentro do intervalo", "2026-06-01T12:00:00-03:00", true],
    ["30/01/2027 23:59:59 em Brasília", "2027-01-30T23:59:59-03:00", true],
    ["31/01/2027 00:00 em Brasília", "2027-01-31T00:00:00-03:00", false],
    ["já 31 em UTC, ainda 30 em Brasília", "2027-01-31T01:00:00Z", true],
    ["já 30 em UTC, ainda 29 em Brasília (antes do início)", "2025-01-30T01:00:00Z", false],
  ])("%s", (_name, now, expected) => {
    expect(check(F, U, now)).toBe(expected);
  });

  it.each([
    ["30 de fevereiro", "2026-02-30"],
    ["31 de abril", "2026-04-31"],
    ["29/02 em ano não bissexto", "2026-02-29"],
    ["mês 00", "2026-00-10"],
    ["mês 13", "2026-13-01"],
    ["dia 00", "2026-01-00"],
    ["formato incorreto", "30/01/2027"],
    ["vazio", ""],
  ])("%s é inválido em qualquer extremo", (_name, bad) => {
    const now = "2026-06-01T12:00:00-03:00";
    expect(check(bad, "2027-01-30", now)).toBe(false);
    expect(check("2025-01-30", bad, now)).toBe(false);
  });

  it("aceita 29/02 em ano bissexto dentro do intervalo", () => {
    expect(check("2028-02-29", "2028-03-01", "2028-02-29T12:00:00-03:00")).toBe(true);
  });

  it("datas ausentes, intervalo invertido e data atual inválida não comprovam", () => {
    const now = "2026-06-01T12:00:00-03:00";
    expect(check(undefined, U, now)).toBe(false);
    expect(check(F, undefined, now)).toBe(false);
    expect(check(U, F, now)).toBe(false);
    expect(check(F, U, "invalid")).toBe(false);
  });

  it("início e fim no mesmo dia: válido só naquele dia", () => {
    expect(check("2026-06-01", "2026-06-01", "2026-06-01T12:00:00-03:00")).toBe(true);
    expect(check("2026-06-01", "2026-06-01", "2026-05-31T12:00:00-03:00")).toBe(false);
    expect(check("2026-06-01", "2026-06-01", "2026-06-02T12:00:00-03:00")).toBe(false);
  });

  it("exibe o card antes do início da vigência? não: card some", () => {
    at("2025-01-29T12:00:00-03:00");
    const { container } = render(section);
    expect(container.querySelector("#cadife-official-heading")).toBeNull();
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
