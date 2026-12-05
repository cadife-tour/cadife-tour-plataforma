import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import * as analytics from "@/core/analytics";
import { institutionalInfo } from "@/content/data";
import type { Locale } from "@/content/types";
import { Footer, SocialIcon } from "@/features/marketing/Footer/Footer";

const renderFooter = (locale: Locale = "pt") =>
  render(
    <LocaleProvider initialLocale={locale}>
      <Footer />
    </LocaleProvider>
  );

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Issue #41 — Footer institucional e CTA final", () => {
  it("expõe landmark contentinfo, marca com nome acessível e assinatura desde o ano oficial", () => {
    renderFooter();
    const footer = screen.getByRole("contentinfo");
    const logo = within(footer).getByRole("img", { name: institutionalInfo.brandName });
    expect(logo).toHaveAttribute("width", "32");
    expect(logo).toHaveAttribute("height", "32");
    expect(
      within(footer).getByText(`Uma experiência. Uma nova memória. Desde 2020.`)
    ).toBeInTheDocument();
  });

  it("agrupa a navegação em <nav> nomeado e os grupos em headings h2", () => {
    renderFooter();
    const nav = screen.getByRole("navigation", { name: /navegação/i });
    expect(within(nav).getAllByRole("link")).toHaveLength(4);
    const h2 = within(screen.getByRole("contentinfo")).getAllByRole("heading", { level: 2 });
    expect(h2.map((h) => h.textContent)).toEqual([
      "Navegação",
      "Atendimento & Contato",
      "Segurança & Conformidade",
    ]);
  });

  it("aponta cada âncora de navegação para um id realmente existente na landing", () => {
    renderFooter();
    const nav = screen.getByRole("navigation", { name: /navegação/i });
    const sources = [
      "features/destinations/DestinationsSection/DestinationsSection.tsx",
      "features/marketing/HowItWorksSection/HowItWorksSection.tsx",
      "features/marketing/AboutAndTrustSection/AboutAndTrustSection.tsx",
      "features/marketing/FaqAndCtaSection/FaqAndCtaSection.tsx",
    ]
      .map((f) => fs.readFileSync(path.join(process.cwd(), "src", f), "utf8"))
      .join("\n");
    for (const link of within(nav).getAllByRole("link")) {
      const href = link.getAttribute("href") ?? "";
      expect(href).toMatch(/^\/#[a-z-]+$/);
      expect(sources).toContain(`id="${href.slice(2)}"`);
    }
  });

  it("copyright usa o ano corrente (dinâmico) e o nome da marca", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2031-06-15T12:00:00Z"));
    renderFooter();
    expect(screen.getByText(/© 2031 CADIFE Tour\. Todos os direitos reservados\./)).toBeVisible();
  });

  it("CTA WhatsApp do Footer aponta para o número oficial e dispara um único evento com source footer", () => {
    const track = vi.spyOn(analytics, "trackEvent");
    renderFooter();
    const cta = screen.getByRole("link", { name: /chamar no whatsapp/i });
    expect(cta).toHaveAttribute("href", expect.stringContaining("wa.me/5547996714510"));
    expect(cta).toHaveAttribute("rel", expect.stringContaining("noopener"));
    fireEvent.click(cta);
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith("whatsapp_conversion", {
      cta_location: "footer",
      locale: "pt",
    });
  });

  it.each([
    ["en", /Privacy Policy/, /Safety & Compliance/, /Since 2020/],
    ["es", /Política de Privacidad/, /Seguridad y Cumplimiento/, /Desde 2020/],
  ] as const)(
    "renderiza %s com links legais, grupos e assinatura traduzidos",
    (locale, privacy, legal, since) => {
      renderFooter(locale);
      const footer = screen.getByRole("contentinfo");
      expect(within(footer).getByRole("link", { name: privacy })).toHaveAttribute(
        "href",
        institutionalInfo.legalLinks.privacyPolicyUrl
      );
      expect(within(footer).getByRole("heading", { name: legal })).toBeInTheDocument();
      expect(within(footer).getByText(since)).toBeInTheDocument();
      expect(footer.textContent).not.toMatch(/Todos os direitos|Dúvidas Frequentes/);
    }
  );

  it("mantém telefone, e-mail e endereço dentro de <address> a partir dos dados oficiais", () => {
    renderFooter();
    const address = screen
      .getByText(institutionalInfo.fiscalAddress.formattedLine1)
      .closest("address");
    expect(address).not.toBeNull();
    expect(address).toHaveTextContent(institutionalInfo.fiscalAddress.formattedLine2);
    expect(screen.getByRole("link", { name: institutionalInfo.email })).toHaveAttribute(
      "href",
      `mailto:${institutionalInfo.email}`
    );
  });

  it("não reintroduz foreground-subtle (contraste 4,07:1 < AA) no Footer", () => {
    const src = fs.readFileSync(
      path.join(process.cwd(), "src/features/marketing/Footer/Footer.tsx"),
      "utf8"
    );
    expect(src).not.toContain("foreground-subtle");
  });

  it("mantém o contrato SocialIcon exportado para consumidores externos (ContactSection)", () => {
    for (const { id } of institutionalInfo.socialLinks) {
      const { container, unmount } = render(<SocialIcon id={id} className="h-4 w-4" />);
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).toHaveClass("h-4", "w-4");
      unmount();
    }
  });
});
