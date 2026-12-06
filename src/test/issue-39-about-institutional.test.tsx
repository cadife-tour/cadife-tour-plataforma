import { describe, expect, it } from "vitest";
import { render, within } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";

const renderSection = (locale: "pt" | "en" | "es") =>
  render(
    <LocaleProvider initialLocale={locale}>
      <AboutAndTrustSection />
    </LocaleProvider>
  );

describe("Issue #39 — Seção Sobre Nós", () => {
  it("apresenta a história desde 2012 e a fundação da agência em 2020", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = container.querySelector("#agencia") as HTMLElement;

    expect(container.querySelectorAll("#agencia")).toHaveLength(1);
    expect(section.tagName).toBe("SECTION");
    expect(section).toHaveAttribute("aria-labelledby", "about-institutional-heading");

    expect(
      within(section).getByRole("heading", { level: 2, name: copy.title })
    ).toBeInTheDocument();
    expect(
      within(section).getByRole("heading", { level: 3, name: copy.historyTitle })
    ).toBeInTheDocument();

    expect(section.textContent).toContain("2012");
    expect(section.textContent).toContain("2020");

    const timeline = within(section).getByRole("list", { name: copy.historyTitle });
    expect(within(timeline).getAllByRole("listitem")).toHaveLength(copy.timeline.length);
    for (const item of copy.timeline) {
      expect(
        within(timeline).getByRole("heading", { level: 4, name: item.title })
      ).toBeInTheDocument();
    }
  });

  it("apresenta a origem do nome CA + DI + FE + Tour e a síntese institucional", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = container.querySelector("#agencia") as HTMLElement;

    expect(
      within(section).getByRole("heading", { level: 3, name: copy.nameTitle })
    ).toBeInTheDocument();

    const composition = within(section).getByTestId("institutional-name-composition");
    expect(composition).toHaveAttribute("aria-hidden", "true");
    for (const part of copy.nameParts) {
      expect(composition.textContent).toContain(part.token);
      expect(composition.textContent).toContain(part.label);
    }

    expect(section.textContent).toContain(copy.nameSummary);
  });

  it("separa os valores institucionais dos diferenciais comerciais", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = container.querySelector("#agencia") as HTMLElement;

    expect(
      within(section).getByRole("heading", { level: 2, name: copy.valuesTitle })
    ).toBeInTheDocument();
    const values = within(section).getByRole("list", { name: copy.valuesTitle });
    expect(within(values).getAllByRole("listitem")).toHaveLength(copy.values.length);
    for (const value of copy.values) {
      expect(
        within(values).getByRole("heading", { level: 3, name: value.title })
      ).toBeInTheDocument();
    }

    expect(
      within(section).getByRole("heading", { level: 2, name: copy.differentialsTitle })
    ).toBeInTheDocument();
    const differentials = within(section).getByRole("list", {
      name: "Diferenciais da CADIFE Tour",
    });
    expect(within(differentials).getAllByRole("listitem")).toHaveLength(3);
    expect(section.textContent).not.toContain("Atendimento Humanizado");
  });

  it("apresenta B2C, B2B e independência comercial", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = container.querySelector("#agencia") as HTMLElement;

    expect(
      within(section).getByRole("heading", { level: 2, name: copy.workingTitle })
    ).toBeInTheDocument();
    expect(
      within(section).getByRole("heading", { level: 3, name: copy.b2cTitle })
    ).toBeInTheDocument();
    expect(
      within(section).getByRole("heading", { level: 3, name: copy.b2bTitle })
    ).toBeInTheDocument();
    expect(
      within(section).getByRole("heading", { level: 3, name: copy.independenceTitle })
    ).toBeInTheDocument();
    expect(section.textContent).toContain(copy.independence);
  });

  it("preserva missão, visão, depoimentos e CADIFE Tour Oficial", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = container.querySelector("#agencia") as HTMLElement;

    expect(
      within(section).getByRole("heading", { level: 3, name: copy.missionLabel })
    ).toBeInTheDocument();
    expect(
      within(section).getByRole("heading", { level: 3, name: copy.visionLabel })
    ).toBeInTheDocument();
    expect(
      within(section).getByRole("heading", {
        level: 2,
        name: "Quem viaja com a gente, viaja acompanhado.",
      })
    ).toBeInTheDocument();
    expect(
      within(section).getByRole("heading", { level: 3, name: "CADIFE Tour Oficial" })
    ).toBeInTheDocument();
  });

  it.each(["en", "es"] as const)("traduz o conteúdo institucional (%s)", (locale) => {
    const { container } = renderSection(locale);
    const copy = aboutInstitutionalCopy[locale];
    const section = container.querySelector("#agencia") as HTMLElement;

    expect(
      within(section).getByRole("heading", { level: 2, name: copy.title })
    ).toBeInTheDocument();
    expect(section.textContent).toContain(copy.history);
    expect(section.textContent).toContain(copy.mission);
    expect(section.textContent).toContain(copy.vision);
    expect(section.textContent).toContain(copy.values[0]!.title);
    expect(section.textContent).toContain(copy.workingTitle);
    expect(section.textContent).toContain(copy.b2cTitle);
    expect(section.textContent).toContain(copy.b2bTitle);
    expect(section.textContent).toContain(copy.independenceTitle);
  });
});
