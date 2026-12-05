import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import type { Locale } from "@/content/types";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";
import { DifferentialCards } from "@/features/marketing/AboutAndTrustSection/DifferentialCards";
import styles from "@/features/marketing/AboutAndTrustSection/DifferentialCards.module.css";

const renderCards = (locale: Locale = "pt") =>
  render(
    <LocaleProvider initialLocale={locale}>
      <DifferentialCards />
    </LocaleProvider>
  );

describe("Issue #37 — Cards de diferenciais", () => {
  it("renderiza os três cards na ordem e com a copy aprovada em PT", () => {
    renderCards();

    const list = screen.getByRole("list", { name: "Diferenciais da CADIFE Tour" });
    const items = within(list).getAllByRole("listitem");

    expect(items).toHaveLength(3);

    expect(
      within(items[0]!).getByRole("heading", { level: 3, name: "Escuta antes do roteiro" })
    ).toBeInTheDocument();
    expect(
      within(items[1]!).getByRole("heading", { level: 3, name: "Presença de verdade" })
    ).toBeInTheDocument();
    expect(
      within(items[2]!).getByRole("heading", { level: 3, name: "Detalhes sob controle" })
    ).toBeInTheDocument();

    expect(
      within(items[0]!).getByText(
        "Sua viagem começa pelo que você deseja sentir, não por uma lista pronta."
      )
    ).toBeInTheDocument();
    expect(
      within(items[1]!).getByText("Atendimento próximo antes, durante e depois de embarcar.")
    ).toBeInTheDocument();
    expect(
      within(items[2]!).getByText("Roteiro, reservas e orientações organizados com clareza.")
    ).toBeInTheDocument();

    expect(screen.queryByText("Atendimento Humanizado")).not.toBeInTheDocument();
  });

  it.each([
    ["en", "Listening before the itinerary", "Your trip starts with what you want to feel"],
    ["es", "Escuchar antes del itinerario", "Tu viaje comienza por lo que deseas sentir"],
  ] as const)("traduz os cards (%s)", (locale, title, description) => {
    renderCards(locale);

    expect(screen.getByRole("heading", { level: 3, name: title })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(description))).toBeInTheDocument();
  });

  it("monta o palco sticky somente no desktop e sem reduced motion", () => {
    renderCards();

    const list = screen.getByRole("list", { name: "Diferenciais da CADIFE Tour" });
    const items = within(list).getAllByRole("listitem");

    expect(list.className).toContain(styles.stage);
    expect(list.parentElement?.className).toContain(styles.track);
    items.forEach((item, index) => {
      expect(item.className).toContain(styles.cardSlot);
      expect(item.style.getPropertyValue("--i")).toBe(String(index));
    });

    const css = fs.readFileSync(
      "src/features/marketing/AboutAndTrustSection/DifferentialCards.module.css",
      "utf8"
    );
    expect(css).toContain("@media (min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    expect(css).toContain("height: calc(100svh + (var(--cards) - 1) * 70vh + 20vh)");
    expect(css).toContain("var(--offset, var(--i)) * 110%");
    expect(css).toContain("var(--stack, 0) * 4.5rem");
    expect(css).toContain("position: sticky");
  });

  it("não adiciona elementos interativos dentro dos cards", () => {
    renderCards();

    const list = screen.getByRole("list", { name: "Diferenciais da CADIFE Tour" });
    expect(within(list).queryAllByRole("link")).toHaveLength(0);
    expect(within(list).queryAllByRole("button")).toHaveLength(0);
  });

  it("está integrado à seção de Agência", () => {
    render(
      <LocaleProvider initialLocale="pt">
        <AboutAndTrustSection />
      </LocaleProvider>
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "Escuta antes do roteiro" })
    ).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Diferenciais da CADIFE Tour" })).toBeInTheDocument();
  });
});
