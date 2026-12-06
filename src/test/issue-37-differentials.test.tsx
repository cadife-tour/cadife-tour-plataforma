import fs from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import type { Locale } from "@/content/types";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";
import { DifferentialCards } from "@/features/marketing/AboutAndTrustSection/DifferentialCards";
import styles from "@/features/marketing/AboutAndTrustSection/DifferentialCards.module.css";

const MEDIA_QUERY =
  "(min-width: 1024px) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)";

const renderCards = (locale: Locale = "pt") =>
  render(
    <LocaleProvider initialLocale={locale}>
      <DifferentialCards />
    </LocaleProvider>
  );

function mockMedia(matches: boolean) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const media = {
    matches,
    media: MEDIA_QUERY,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn((type: string, listener: (event: MediaQueryListEvent) => void) => {
      if (type === "change") listeners.add(listener);
    }),
    removeEventListener: vi.fn((type: string, listener: (event: MediaQueryListEvent) => void) => {
      if (type === "change") listeners.delete(listener);
    }),
    dispatchEvent: vi.fn(),
    dispatchChange: () => {
      for (const listener of listeners) {
        listener({ matches: media.matches } as MediaQueryListEvent);
      }
    },
  };

  vi.spyOn(window, "matchMedia").mockReturnValue(media as unknown as MediaQueryList);
  return media;
}

afterEach(() => vi.restoreAllMocks());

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

  it("mantém a lista estática por padrão, sem depender de JS", () => {
    renderCards();

    const list = screen.getByRole("list", { name: "Diferenciais da CADIFE Tour" });
    const track = list.parentElement as HTMLElement;
    const items = within(list).getAllByRole("listitem");

    expect(track).not.toHaveAttribute("data-enhanced");
    expect(list.className).toContain(styles.stage);
    expect(track.className).toContain(styles.track);
    items.forEach((item, index) => {
      expect(item.className).toContain(styles.cardSlot);
      expect(item.style.getPropertyValue("--i")).toBe(String(index));
    });

    const css = fs.readFileSync(
      "src/features/marketing/AboutAndTrustSection/DifferentialCards.module.css",
      "utf8"
    );
    expect(css).toMatch(/\.cardSlot\s*{\s*position:\s*static;/);
    expect(css).toContain(
      "@media (min-width: 1024px) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)"
    );
    expect(css).toContain('.track[data-enhanced="true"] .stage');
    expect(css).toContain('.track[data-enhanced="true"] .cardSlot');
    expect(css).toContain("height: calc(100svh + (var(--cards) - 1) * 70vh + 20vh)");
    expect(css).toContain("var(--offset, var(--i)) * 110%");
    expect(css).toContain("var(--stack, 0) * 4.5rem");
    expect(css).toContain("position: sticky");

    const component = fs.readFileSync(
      "src/features/marketing/AboutAndTrustSection/DifferentialCards.tsx",
      "utf8"
    );
    expect(component).toContain(MEDIA_QUERY);
  });

  it("ativa o palco somente quando o JS confirma desktop, altura e motion", () => {
    const media = mockMedia(true);
    renderCards();

    const list = screen.getByRole("list", { name: "Diferenciais da CADIFE Tour" });
    const track = list.parentElement as HTMLElement;

    expect(track).toHaveAttribute("data-enhanced", "true");

    media.matches = false;
    act(() => media.dispatchChange());
    expect(track).not.toHaveAttribute("data-enhanced");

    media.matches = true;
    act(() => media.dispatchChange());
    expect(track).toHaveAttribute("data-enhanced", "true");
  });

  it("não ativa o palco quando a viewport não atende aos critérios", () => {
    mockMedia(false);
    renderCards();

    const list = screen.getByRole("list", { name: "Diferenciais da CADIFE Tour" });
    const track = list.parentElement as HTMLElement;

    expect(track).not.toHaveAttribute("data-enhanced");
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
