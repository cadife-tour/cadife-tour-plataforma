import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { agencyValues } from "@/content/data";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";

const renderSection = (locale: "pt" | "en" | "es") =>
  render(
    <LocaleProvider initialLocale={locale}>
      <AboutAndTrustSection />
    </LocaleProvider>
  );

describe("Issue #39 — Seção Sobre Nós", () => {
  it("mantém uma única âncora e apresenta história, missão, visão e valores", () => {
    const { container } = renderSection("pt");

    expect(container.querySelectorAll("#agencia")).toHaveLength(1);
    const section = container.querySelector("#agencia") as HTMLElement;
    expect(section.tagName).toBe("SECTION");
    expect(section).toHaveAttribute("aria-labelledby", "about-institutional-heading");

    expect(
      within(section).getByRole("heading", {
        level: 2,
        name: /desde 2020, viagens que começam pela escuta/i,
      })
    ).toBeInTheDocument();
    expect(within(section).getByRole("heading", { level: 3, name: "Missão" })).toBeInTheDocument();
    expect(within(section).getByRole("heading", { level: 3, name: "Visão" })).toBeInTheDocument();
    expect(
      within(section).getByRole("heading", { level: 3, name: "Nossos valores" })
    ).toBeInTheDocument();

    expect(section.textContent).toContain("De Joinville para todo o Brasil");
    for (const value of agencyValues) {
      expect(section.textContent).toContain(value.title.pt);
      expect(section.textContent).toContain(value.description.pt);
    }
  });

  it.each([
    ["en", /since 2020, journeys that begin with listening/i, "Mission", "Vision", "Our values"],
    [
      "es",
      /desde 2020, viajes que comienzan con la escucha/i,
      "Misión",
      "Visión",
      "Nuestros valores",
    ],
  ] as const)(
    "traduz história, missão, visão e valores (%s)",
    (locale, title, mission, vision, values) => {
      renderSection(locale);

      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 3, name: mission })).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 3, name: vision })).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 3, name: values })).toBeInTheDocument();
    }
  );
});
