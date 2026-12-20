import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import type { Locale } from "@/content/types";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { institutionalInfo } from "@/content/data";
import { getDestinationLanding } from "@/content/destinations";
import { destinationUiLabels } from "@/content/destinations/labels";
import { reviewsLabels } from "@/features/reviews/labels";
import { demoReviews } from "@/features/reviews/mock";
import { ReviewsContent } from "@/features/reviews/ReviewsContent";
import type { ReviewsData } from "@/features/reviews/types";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";
import { DestinationLanding } from "@/features/destinations/DestinationLanding/DestinationLanding";
import * as analytics from "@/core/analytics";
import { useGpuCapability } from "@/features/visual-journey/hooks/useGpuCapability";

vi.mock("@/features/visual-journey/hooks/useGpuCapability", () => ({
  useGpuCapability: vi.fn(),
}));

const capability = vi.mocked(useGpuCapability);

// O card Cadastur some após o vencimento: fixa uma data dentro da validade.
vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-08T12:00:00-03:00") });

const differentialsLabel: Record<Locale, string> = {
  pt: "Diferenciais da CADIFE Tour",
  en: "CADIFE Tour advantages",
  es: "Ventajas de CADIFE Tour",
};

const officialCardTitle: Record<Locale, string> = {
  pt: "CADIFE Tour Oficial",
  en: "CADIFE Tour Official",
  es: "CADIFE Tour Oficial",
};

beforeEach(() => {
  capability.mockReturnValue({
    canRender3D: true,
    isReducedMotion: false,
    isSaveData: false,
    isConstrainedDevice: false,
    hasWebGL: true,
    effectiveDpr: 1,
  });
});

afterEach(() => vi.restoreAllMocks());

function renderLanding(locale: Locale) {
  return render(
    <LocaleProvider initialLocale={locale}>
      <DestinationLanding slug="chile" locale={locale} />
    </LocaleProvider>
  );
}

describe("Módulos compartilhados das landings de destino (#48 / #50)", () => {
  it.each(["pt", "en", "es"] as const)(
    "%s: usa a seção Sobre Nós/confiança completa e idêntica à da home",
    (locale) => {
      const { container } = renderLanding(locale);
      const institutional = aboutInstitutionalCopy[locale];
      const section = container.querySelector("#agencia") as HTMLElement;

      expect(section).toBeInTheDocument();
      expect(section).toHaveAttribute("aria-labelledby", "about-institutional-heading");
      expect(
        within(section).getByRole("heading", { level: 2, name: institutional.title })
      ).toBeInTheDocument();

      for (const paragraph of institutional.intro) {
        expect(section.textContent).toContain(paragraph);
      }
      for (const paragraph of institutional.history) {
        expect(section.textContent).toContain(paragraph);
      }
      for (const paragraph of institutional.independence) {
        expect(section.textContent).toContain(paragraph);
      }
      expect(section.textContent).toContain(institutional.mission);
      expect(section.textContent).toContain(institutional.vision);
      expect(
        within(section).getByRole("heading", { level: 2, name: institutional.valuesTitle })
      ).toBeInTheDocument();
      expect(
        within(section).getByRole("heading", { level: 2, name: institutional.workingTitle })
      ).toBeInTheDocument();
      expect(
        within(section).getByRole("heading", { level: 2, name: institutional.differentialsTitle })
      ).toBeInTheDocument();
      expect(section.textContent).toContain(institutional.differentialsIntro);

      const differentials = within(section).getByRole("list", {
        name: differentialsLabel[locale],
      });
      expect(within(differentials).getAllByRole("listitem")).toHaveLength(3);

      const reviews = container.querySelector("#depoimentos") as HTMLElement;
      expect(
        within(reviews).getByRole("heading", { level: 2, name: reviewsLabels[locale].title })
      ).toBeInTheDocument();
      expect(within(reviews).getByText(reviewsLabels[locale].unavailable)).toBeInTheDocument();

      for (const name of [reviewsLabels[locale].seeAllAria, reviewsLabels[locale].writeAria]) {
        const link = within(reviews).getByRole("link", { name });
        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", "noopener noreferrer");
      }

      expect(
        within(reviews).getByRole("heading", { level: 3, name: officialCardTitle[locale] })
      ).toBeInTheDocument();
      expect(
        within(reviews).getByRole("img", {
          name: new RegExp(institutionalInfo.cadastur.number.replaceAll(".", "\\.")),
        })
      ).toHaveAttribute("src", expect.stringContaining("selo-cadastur.webp"));

      if (locale !== "pt") {
        expect(within(section).queryByText(aboutInstitutionalCopy.pt.title)).toBeNull();
        expect(within(reviews).queryByText(reviewsLabels.pt.unavailable)).toBeNull();
      }
    }
  );

  it("mantém o locale explícito na seção compartilhada, mesmo sob provider em PT", () => {
    const { container } = render(
      <LocaleProvider initialLocale="pt">
        <AboutAndTrustSection locale="en" />
      </LocaleProvider>
    );

    expect(container.querySelector("#agencia")?.textContent).toContain(
      aboutInstitutionalCopy.en.title
    );
    expect(container.querySelector("#agencia")?.textContent).not.toContain(
      aboutInstitutionalCopy.pt.title
    );
  });

  it("mantém a lista de diferenciais no comportamento completo da home (palco sticky)", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      media: "",
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } as unknown as MediaQueryList);

    renderLanding("pt");

    const list = screen.getByRole("list", { name: differentialsLabel.pt });
    const track = list.parentElement as HTMLElement;
    expect(track).toHaveAttribute("data-enhanced", "true");
    expect(track).not.toHaveAttribute("data-compact");
  });

  it("integra Sobre Nós, FAQ e Contato compartilhados na ordem da home", () => {
    const copy = getDestinationLanding("chile")?.copy.pt;
    const labels = destinationUiLabels.pt;
    const { container } = renderLanding("pt");

    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelectorAll("#agencia")).toHaveLength(1);
    expect(container.querySelectorAll("#depoimentos")).toHaveLength(1);
    expect(container.querySelectorAll("#faq")).toHaveLength(1);
    expect(container.querySelectorAll("#contato")).toHaveLength(1);
    expect(container.querySelector("#duvidas")).toBeNull();

    const trust = container.querySelector("#agencia") as HTMLElement;
    const faq = container.querySelector("#faq") as HTMLElement;
    const contact = container.querySelector("#contato") as HTMLElement;
    expect(trust.compareDocumentPosition(faq) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(faq.compareDocumentPosition(contact) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    expect(
      within(trust).getByRole("heading", { level: 2, name: aboutInstitutionalCopy.pt.title })
    ).toBeInTheDocument();
    expect(
      within(trust).getByRole("heading", { level: 2, name: reviewsLabels.pt.title })
    ).toBeInTheDocument();

    expect(within(faq).getByText(labels.faqEyebrow)).toBeInTheDocument();
    expect(
      within(faq).getByRole("heading", { level: 2, name: copy?.faq.title })
    ).toBeInTheDocument();
    expect(within(faq).getByText(labels.faqSubtitle)).toBeInTheDocument();
    for (const item of copy?.faq.items ?? []) {
      expect(within(faq).getByText(item.question)).toBeInTheDocument();
    }

    expect(
      within(contact).getByRole("heading", { level: 2, name: copy?.cta.title })
    ).toBeInTheDocument();
    expect(within(contact).getByText(copy?.cta.description ?? "")).toBeInTheDocument();
    expect(within(contact).getByText(labels.contactNote)).toBeInTheDocument();
    expect(within(contact).getByText(copy?.cta.label ?? "")).toBeInTheDocument();
    expect(
      within(contact).getByRole("link", {
        name: `${copy?.cta.label} no WhatsApp (abre em nova aba)`,
      })
    ).toBeInTheDocument();
    expect(
      Array.from(container.querySelectorAll("section[id]")).map((section) => section.id)
    ).toEqual(expect.arrayContaining(["experiencias", "agencia", "faq", "contato"]));
  });

  it.each([
    ["pt", " no WhatsApp (abre em nova aba)"],
    ["en", " on WhatsApp (opens in new tab)"],
    ["es", " por WhatsApp (abre en nueva pestaña)"],
  ] as const)(
    "CTA de contato em %s contém o texto visível no nome acessível (WCAG 2.5.3)",
    (locale, suffix) => {
      const copy = getDestinationLanding("chile")?.copy[locale];
      const { container } = renderLanding(locale);
      const contact = container.querySelector("#contato") as HTMLElement;
      const expectedName = `${copy?.cta.label}${suffix}`;

      expect(within(contact).getByText(copy?.cta.label ?? "")).toBeInTheDocument();
      const cta = within(contact).getByRole("link", { name: expectedName });
      expect(cta).toHaveAttribute("aria-label", expectedName);
      expect(cta.getAttribute("aria-label")).toContain(copy?.cta.label ?? "");
    }
  );

  it("mantém o evento faq_toggle no FAQ compartilhado da landing", () => {
    const track = vi.spyOn(analytics, "trackEvent");
    const { container } = renderLanding("pt");

    const details = container.querySelector("#faq details") as HTMLDetailsElement;
    expect(details).toBeInTheDocument();
    fireEvent(details, new Event("toggle"));
    expect(track).toHaveBeenCalledWith(
      "faq_toggle",
      expect.objectContaining({ locale: "pt", question_id: "faq_1" })
    );
  });

  it("renderiza o bloco de avaliações no idioma da rota desde o HTML do servidor", () => {
    const data: ReviewsData = { status: "ready", source: "demo", ...demoReviews };

    const htmlEn = renderToString(<ReviewsContent data={data} locale="en" />);
    expect(htmlEn).toContain(reviewsLabels.en.demo);
    expect(htmlEn).toContain(reviewsLabels.en.listLabel);
    expect(htmlEn).not.toContain(reviewsLabels.pt.demo);
    expect(htmlEn).not.toContain(reviewsLabels.pt.listLabel);

    const htmlEs = renderToString(<ReviewsContent data={data} locale="es" />);
    expect(htmlEs).toContain(reviewsLabels.es.demo);
    expect(htmlEs).not.toContain(reviewsLabels.pt.demo);

    const fallbackEn = renderToString(
      <ReviewsContent data={{ status: "unavailable" }} locale="en" />
    );
    expect(fallbackEn).toContain(reviewsLabels.en.unavailable);
    expect(fallbackEn).not.toContain(reviewsLabels.pt.unavailable);
  });
});
