import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { agencyValues } from "@/content/data";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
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
    const copy = aboutInstitutionalCopy.pt;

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
      within(section).getByRole("heading", { level: 2, name: "Nossos valores" })
    ).toBeInTheDocument();

    const valuesGroup = within(section).getByRole("group", { name: "Nossos valores" });
    expect(section.textContent).toContain(copy.history);
    expect(section.textContent).toContain(copy.mission);
    expect(section.textContent).toContain(copy.vision);
    for (const value of agencyValues) {
      expect(valuesGroup.textContent).toContain(value.title.pt);
      expect(valuesGroup.textContent).toContain(value.description.pt);
    }
  });

  it.each([
    ["en", /since 2020, journeys that begin with listening/i, "Mission", "Vision"],
    ["es", /desde 2020, viajes que comienzan con la escucha/i, "Misión", "Visión"],
  ] as const)("traduz história, missão, visão e valores (%s)", (locale, title, mission, vision) => {
    const { container } = renderSection(locale);
    const copy = aboutInstitutionalCopy[locale];
    const section = container.querySelector("#agencia") as HTMLElement;

    expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: mission })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: vision })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: copy.valuesLabel })).toBeInTheDocument();
    expect(within(section).getByRole("group", { name: copy.valuesLabel })).toBeInTheDocument();

    expect(section.textContent).toContain(copy.history);
    expect(section.textContent).toContain(copy.mission);
    expect(section.textContent).toContain(copy.vision);
  });
});
