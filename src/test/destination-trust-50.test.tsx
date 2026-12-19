import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import type { Locale } from "@/content/types";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { institutionalInfo } from "@/content/data";
import { reviewsLabels } from "@/features/reviews/labels";
import { demoReviews } from "@/features/reviews/mock";
import { ReviewsContent } from "@/features/reviews/ReviewsContent";
import type { ReviewsData } from "@/features/reviews/types";
import { DestinationTrustSection } from "@/features/destinations/DestinationLanding/DestinationTrustSection";
import { DestinationLanding } from "@/features/destinations/DestinationLanding/DestinationLanding";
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

describe("Bloco de confiança das landings de destino (#48 / #50)", () => {
  it.each(["pt", "en", "es"] as const)(
    "%s: reutiliza apresentação institucional, diferenciais, avaliações/CTAs e card Cadastur",
    (locale) => {
      const { container } = render(
        <LocaleProvider initialLocale={locale}>
          <DestinationTrustSection locale={locale} />
        </LocaleProvider>
      );
      const institutional = aboutInstitutionalCopy[locale];
      const section = container.querySelector("#agencia") as HTMLElement;

      expect(section).toBeInTheDocument();
      expect(section).toHaveAttribute("aria-labelledby", "destination-institutional-heading");
      expect(
        within(section).getByRole("heading", { level: 2, name: institutional.title })
      ).toBeInTheDocument();
      for (const paragraph of institutional.intro) {
        expect(section.textContent).toContain(paragraph);
      }

      expect(
        within(section).getByRole("heading", {
          level: 2,
          name: institutional.differentialsTitle,
        })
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

  it("mantém a lista de diferenciais estática no modo compacto", () => {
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

    render(
      <LocaleProvider initialLocale="pt">
        <DestinationTrustSection locale="pt" />
      </LocaleProvider>
    );

    const list = screen.getByRole("list", { name: differentialsLabel.pt });
    const track = list.parentElement as HTMLElement;
    expect(track).toHaveAttribute("data-compact", "true");
    expect(track).not.toHaveAttribute("data-enhanced");
  });

  it("integra o bloco na landing antes do FAQ, com um único H1", () => {
    const { container } = render(
      <LocaleProvider initialLocale="pt">
        <DestinationLanding slug="chile" locale="pt" />
      </LocaleProvider>
    );

    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelectorAll("#agencia")).toHaveLength(1);
    expect(container.querySelectorAll("#depoimentos")).toHaveLength(1);

    const trust = container.querySelector("#agencia") as HTMLElement;
    const faq = container.querySelector("#duvidas") as HTMLElement;
    expect(trust.compareDocumentPosition(faq) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      within(trust).getByRole("heading", { level: 2, name: aboutInstitutionalCopy.pt.title })
    ).toBeInTheDocument();
    expect(
      within(trust).getByRole("heading", { level: 2, name: reviewsLabels.pt.title })
    ).toBeInTheDocument();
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
