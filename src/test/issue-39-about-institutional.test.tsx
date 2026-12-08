import { describe, expect, it, vi } from "vitest";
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

const getSection = (container: HTMLElement) => container.querySelector("#agencia") as HTMLElement;

const OFFICIAL_MISSION =
  "Transformar sonhos e necessidades de viagem em experiências memoráveis, oferecendo soluções personalizadas com excelência, praticidade, segurança e atendimento humanizado, cuidando de cada detalhe e construindo relações de confiança com pessoas e empresas.";

const OFFICIAL_VISION =
  "Ser reconhecida como referência em turismo personalizado e soluções de viagens para pessoas e empresas, conectando clientes ao mundo por meio da excelência, da inovação, da ética e do compromisso com experiências que geram valor e memórias duradouras.";

// O card Cadastur some após o vencimento: fixa uma data dentro da validade.
vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-08T12:00:00-03:00") });

describe("Issue #39 — Seção Sobre Nós", () => {
  it("apresenta a história desde 2012 e a fundação da agência em 2020", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = getSection(container);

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

  it("preserva a redação integral da apresentação institucional", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = getSection(container);

    expect(
      within(section).getByRole("heading", {
        level: 2,
        name: "Uma nova experiência, uma nova memória.",
      })
    ).toBeInTheDocument();

    for (const paragraph of copy.intro) {
      expect(section.textContent).toContain(paragraph);
    }

    const intro = copy.intro.join(" ");
    expect(intro).toContain("Fundada em 2020");
    expect(intro).toContain("iniciada em 2012 por seus fundadores, Diego e Fernanda");
    expect(intro).toContain("turismo nacional, internacional, receptivo, emissivo e corporativo");
  });

  it("preserva a redação integral da história e as experiências profissionais", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = getSection(container);

    for (const paragraph of copy.history) {
      expect(section.textContent).toContain(paragraph);
    }

    const history = copy.history.join(" ");
    expect(history).toContain("curso de extensão e capacitação");
    expect(history).toContain("Universidade da Região de Joinville — Univille");
    expect(history).toContain("estágios em hotéis, bares e restaurantes");
    expect(history).toContain("navios de cruzeiro de duas grandes companhias do setor");
    expect(history).toContain("hospitalidade, gastronomia, atendimento e turismo");
    expect(history).toContain("centenas de viajantes");
  });

  it("apresenta a origem do nome CA + DI + FE + Tour e a síntese institucional", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = getSection(container);

    expect(
      within(section).getByRole("heading", { level: 3, name: copy.nameTitle })
    ).toBeInTheDocument();
    expect(section.textContent).toContain(copy.nameIntro);

    const composition = within(section).getByTestId("institutional-name-composition");
    expect(composition).toHaveAttribute("aria-hidden", "true");
    for (const part of copy.nameParts) {
      expect(composition.textContent).toContain(part.token);
      expect(composition.textContent).toContain(part.label);
    }

    expect(section.textContent).toContain(copy.nameSummary);
  });

  it.each([
    ["en", "Casal (couple)"],
    ["es", "Casal (pareja)"],
  ] as const)("mantém a palavra Casal com tradução (%s)", (locale, casalLabel) => {
    const { container } = renderSection(locale);
    const composition = within(getSection(container)).getByTestId("institutional-name-composition");

    expect(composition.textContent).toContain(casalLabel);
  });

  it("separa os valores institucionais dos diferenciais comerciais", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = getSection(container);

    expect(
      within(section).getByRole("heading", { level: 2, name: copy.valuesTitle })
    ).toBeInTheDocument();
    const values = within(section).getByRole("list", { name: copy.valuesTitle });
    expect(within(values).getAllByRole("listitem")).toHaveLength(7);
    for (const value of copy.values) {
      expect(
        within(values).getByRole("heading", { level: 3, name: value.title })
      ).toBeInTheDocument();
      expect(values.textContent).toContain(value.description);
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

  it("usa a redação oficial dos sete valores institucionais", () => {
    const { container } = renderSection("pt");
    const section = getSection(container);

    expect(section.textContent).toContain(
      "Colocamos as necessidades, os objetivos e a satisfação de nossos clientes no centro de nossas decisões."
    );
    expect(section.textContent).toContain(
      "Utilizamos conhecimento, tecnologia e novas possibilidades para simplificar processos e aprimorar a experiência de nossos clientes."
    );
    expect(section.textContent).toContain(
      "Acreditamos no poder das viagens de conectar pessoas, ampliar horizontes, transformar perspectivas e criar memórias."
    );
  });

  it("apresenta B2C, B2B e independência comercial", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = getSection(container);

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

    for (const paragraph of copy.independence) {
      expect(section.textContent).toContain(paragraph);
    }
  });

  it("preserva o modelo de atuação multimarcas e a rede de parceiros", () => {
    const { container } = renderSection("pt");
    const section = getSection(container);

    expect(section.textContent).toContain("multimarcas e multiparceiros (multibandeiras)");
    expect(section.textContent).toContain("sem vínculo de exclusividade com um único fornecedor");
    expect(section.textContent).toContain(
      "operadoras, companhias aéreas, redes hoteleiras, companhias de cruzeiros, receptivos e prestadores de serviços especializados"
    );
    expect(section.textContent).toContain("parceiros jurídicos");
    expect(section.textContent).toContain("vistos e outras necessidades documentais");
    expect(section.textContent).toContain("experiência integrada");
  });

  it("preserva a redação oficial de missão e visão", () => {
    const { container } = renderSection("pt");
    const copy = aboutInstitutionalCopy.pt;
    const section = getSection(container);

    expect(
      within(section).getByRole("heading", { level: 3, name: copy.missionLabel })
    ).toBeInTheDocument();
    expect(
      within(section).getByRole("heading", { level: 3, name: copy.visionLabel })
    ).toBeInTheDocument();
    expect(copy.mission).toBe(OFFICIAL_MISSION);
    expect(copy.vision).toBe(OFFICIAL_VISION);
    expect(section.textContent).toContain(OFFICIAL_MISSION);
    expect(section.textContent).toContain(OFFICIAL_VISION);
  });

  it("preserva depoimentos e CADIFE Tour Oficial", () => {
    const { container } = renderSection("pt");
    const section = getSection(container);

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

  it.each([
    ["pt", "Cuidado em cada etapa"],
    ["en", "Care at every step"],
    ["es", "Cuidado en cada etapa"],
  ] as const)(
    "%s: sobretítulo acima do título dos diferenciais, sem novo heading",
    (locale, text) => {
      const { container } = renderSection(locale);
      const heading = getSection(container).querySelector("#about-differentials-heading")!;
      const eyebrow = heading.previousElementSibling!;

      expect(eyebrow.tagName).toBe("P");
      expect(eyebrow).toHaveTextContent(text);
      expect(heading).toHaveTextContent(aboutInstitutionalCopy[locale].differentialsTitle);
    }
  );

  it.each(["pt", "en", "es"] as const)(
    "%s: depoimentos é uma região nomeada e o link Cadastur começa pelo texto visível",
    (locale) => {
      const { container } = renderSection(locale);
      const reviews = container.querySelector("#depoimentos")!;
      expect(reviews.tagName).toBe("SECTION");
      expect(reviews).toHaveAttribute("aria-labelledby", "reviews-heading");

      const link = container.querySelector<HTMLAnchorElement>('a[href*="cadastur"]')!;
      const visible = link.firstChild!.textContent!;
      expect(link.getAttribute("aria-label")!.startsWith(visible)).toBe(true);
    }
  );

  it.each(["en", "es"] as const)("traduz o conteúdo institucional (%s)", (locale) => {
    const { container } = renderSection(locale);
    const copy = aboutInstitutionalCopy[locale];
    const section = getSection(container);

    expect(
      within(section).getByRole("heading", { level: 2, name: copy.title })
    ).toBeInTheDocument();

    for (const paragraph of copy.intro) {
      expect(section.textContent).toContain(paragraph);
    }
    for (const paragraph of copy.history) {
      expect(section.textContent).toContain(paragraph);
    }
    for (const paragraph of copy.independence) {
      expect(section.textContent).toContain(paragraph);
    }

    expect(section.textContent).toContain(copy.mission);
    expect(section.textContent).toContain(copy.vision);
    expect(section.textContent).toContain(copy.values[0]!.title);
    expect(section.textContent).toContain(copy.workingTitle);
    expect(section.textContent).toContain(copy.b2cTitle);
    expect(section.textContent).toContain(copy.b2bTitle);
    expect(section.textContent).toContain(copy.independenceTitle);
  });
});
