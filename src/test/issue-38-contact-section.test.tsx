import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { FaqAndCtaSection } from "@/features/marketing/FaqAndCtaSection/FaqAndCtaSection";
import { institutionalInfo } from "@/content/data";
import * as analytics from "@/core/analytics";

const renderIn = (locale: "pt" | "en" | "es", phoneNumber?: string | null) =>
  render(
    <LocaleProvider initialLocale={locale}>
      <FaqAndCtaSection phoneNumber={phoneNumber} />
    </LocaleProvider>
  );

afterEach(() => vi.restoreAllMocks());

describe("Issue #38 — Seção Contato", () => {
  it("renderiza âncora única, headline e mensagem de atendimento humano", () => {
    const { container } = renderIn("pt");
    expect(container.querySelectorAll("#contato")).toHaveLength(1);
    const section = container.querySelector("#contato") as HTMLElement;
    expect(section.tagName).toBe("SECTION");
    expect(
      within(section).getByRole("heading", { level: 2, name: "Sua próxima memória começa aqui." })
    ).toBeInTheDocument();
    expect(section.textContent).toContain("Atendimento humano em Joinville para todo o Brasil.");
    expect(section.textContent).toContain("Uma nova experiência, uma nova memória.");
  });

  it("preserva o FAQ semântico e o evento faq_toggle", () => {
    const track = vi.spyOn(analytics, "trackEvent");
    const { container } = renderIn("pt");
    const details = container.querySelector("#faq details") as HTMLDetailsElement;
    expect(details).toBeInTheDocument();
    fireEvent(details, new Event("toggle"));
    expect(track).toHaveBeenCalledWith("faq_toggle", expect.objectContaining({ locale: "pt" }));
  });

  it.each([
    ["pt", "Fale com a CADIFE Tour"],
    ["en", "Talk to CADIFE Tour"],
    ["es", "Habla con CADIFE Tour"],
  ] as const)("CTA WhatsApp (%s) usa o número oficial e mensagem contextual", (locale, label) => {
    renderIn(locale);
    const cta = screen.getByRole("link", { name: new RegExp(label, "i") });
    const url = new URL(cta.getAttribute("href")!);
    expect(url.hostname).toBe("wa.me");
    expect(url.pathname).toBe(`/${institutionalInfo.whatsapp.raw}`);
    expect(url.searchParams.get("text")).toBeTruthy();
    expect(cta).toHaveAttribute("target", "_blank");
    expect(cta.getAttribute("rel")).toContain("noopener");
  });

  it("sobrescreve phoneNumber", () => {
    renderIn("pt", "5511999998888");
    const cta = screen.getByRole("link", { name: /fale com a cadife tour/i });
    expect(new URL(cta.getAttribute("href")!).pathname).toBe("/5511999998888");
  });

  it("dispara whatsapp_conversion uma única vez por clique, sem PII", () => {
    const track = vi.spyOn(analytics, "trackEvent");
    renderIn("en");
    fireEvent.click(screen.getByRole("link", { name: /talk to cadife tour/i }));
    const calls = track.mock.calls.filter(([n]) => n === "whatsapp_conversion");
    expect(calls).toHaveLength(1);
    expect(calls[0]?.[1]).toEqual({ cta_location: "faq_banner", locale: "en" });
  });

  it("fallback por e-mail quando o WhatsApp não está configurado", () => {
    const { container } = renderIn("pt", null);
    const section = container.querySelector("#contato") as HTMLElement;
    expect(within(section).queryByRole("link", { name: /fale com a cadife tour/i })).toBeNull();
    const mail = within(section).getByRole("link", { name: /falar com consultor por e-mail/i });
    expect(mail.getAttribute("href")).toContain(`mailto:${institutionalInfo.email}`);
  });

  it.each(["pt", "en", "es"] as const)(
    "redes sociais oficiais com nome acessível (%s)",
    (locale) => {
      const { container } = renderIn(locale);
      const section = container.querySelector("#contato") as HTMLElement;
      for (const social of institutionalInfo.socialLinks) {
        const link = within(section).getByRole("link", { name: new RegExp(social.name) });
        expect(link).toHaveAttribute("href", social.url);
        expect(link).toHaveAttribute("target", "_blank");
        expect(link.getAttribute("rel")).toContain("noopener");
      }
      expect(
        within(section).getByRole("link", { name: new RegExp(institutionalInfo.email) })
      ).toHaveAttribute("href", `mailto:${institutionalInfo.email}`);
    }
  );

  it("background é decorativo", () => {
    const { container } = renderIn("pt");
    const img = container.querySelector("#contato img") as HTMLImageElement;
    expect(img).toHaveAttribute("alt", "");
    expect(img.getAttribute("loading")).toBe("lazy");
  });
});
