import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/(site)/page";
import type { Locale } from "@/content/types";
import * as analytics from "@/core/analytics";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { destinationPath } from "@/core/routing/destinations";
import { Footer } from "@/features/marketing/Footer/Footer";
import { Header } from "@/features/marketing/Header/Header";
import { SkipToContent } from "@/shared/ui/SkipToContent/SkipToContent";

/** Mesma composição do `app/layout.tsx` (sem <html>), com a página inicial real. */
const renderSite = () =>
  render(
    <LocaleProvider>
      <SkipToContent />
      <Header />
      <main>
        <HomePage />
      </main>
      <Footer />
    </LocaleProvider>
  );

/** Um texto representativo por região da página. */
const EXPECTED: Record<Locale, Record<string, string>> = {
  pt: {
    code: "PT",
    skip: "Pular para o conteúdo principal",
    menu: "Depoimentos",
    hero: "Uma nova experiência. Uma nova memória.",
    video: "Vídeo anterior",
    country: "França",
    category: "CULTURA",
    differentials: "Cuidado em cada etapa",
    card: "Escuta antes do roteiro",
    reviews: "Quem viaja com a gente, viaja acompanhado.",
    cadastur: "CADIFE Tour Oficial",
    faq: "Dúvidas comuns sobre nossos serviços",
  },
  en: {
    code: "EN",
    skip: "Skip to main content",
    menu: "Testimonials",
    hero: "A new experience. A new memory.",
    video: "Previous video",
    country: "France",
    category: "CULTURE",
    differentials: "Care at every step",
    card: "Listening before the itinerary",
    reviews: "When you travel with us, you never travel alone.",
    cadastur: "CADIFE Tour Official",
    faq: "Common questions about our advisory",
  },
  es: {
    code: "ES",
    skip: "Saltar al contenido principal",
    menu: "Testimonios",
    hero: "Una nueva experiencia. Un nuevo recuerdo.",
    video: "Video anterior",
    country: "Francia",
    category: "CULTURA",
    differentials: "Cuidado en cada etapa",
    card: "Escuchar antes del itinerario",
    reviews: "Quien viaja con nosotros, viaja acompañado.",
    cadastur: "CADIFE Tour Oficial",
    faq: "Dudas comunes sobre nuestros servicios",
  },
};

function expectWholeSiteIn(locale: Locale) {
  const t = EXPECTED[locale];
  expect(document.documentElement.lang).toBe(locale === "pt" ? "pt-BR" : locale);
  for (const selector of screen.getAllByRole("button", { expanded: false, name: /: / })) {
    if (selector.getAttribute("aria-haspopup") === "listbox") {
      expect(selector).toHaveTextContent(t.code!);
    }
  }
  const text = document.body.textContent!;
  for (const key of ["skip", "menu", "differentials", "card", "reviews", "cadastur", "faq"]) {
    expect(text, key).toContain(t[key]);
  }
  expect(screen.getAllByRole("heading", { level: 1 })[0]).toHaveTextContent(t.hero!);
  expect(screen.getByRole("button", { name: t.video })).toBeInTheDocument();
  const links = screen.getByRole("navigation", { name: /^Destinos$|^Destinations$/ });
  expect(within(links).getByRole("link", { name: t.country })).toHaveAttribute(
    "href",
    destinationPath("franca", locale)
  );
  expect(document.querySelector("#destinos")!.textContent).toContain(t.category);
}

const browser = (...languages: string[]) =>
  vi.spyOn(window.navigator, "languages", "get").mockReturnValue(languages);

const choose = (option: RegExp) => {
  const trigger = screen
    .getAllByRole("button", { name: /: / })
    .find((button) => button.getAttribute("aria-haspopup") === "listbox")!;
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole("option", { name: option }));
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

// O card Cadastur some após o vencimento: fixa uma data dentro da validade.
vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-08T12:00:00-03:00") });

// Cada caso renderiza a home inteira (Header, Hero, seções, Footer) uma ou mais
// vezes em jsdom; o timeout padrão de 5s estoura sob carga sem indicar regressão.
describe("Issue #12 — o idioma vale para a página inteira (RF-002)", { timeout: 20000 }, () => {
  it.each<[string[], Locale | null, Locale]>([
    [["pt-BR"], null, "pt"],
    [["pt-PT"], null, "pt"],
    [["en-US"], null, "en"],
    [["en-GB"], null, "en"],
    [["es-ES"], null, "es"],
    [["es-AR"], null, "es"],
    [["fr-FR", "es-MX"], null, "es"],
    [["fr-FR"], null, "pt"],
    [["en-US"], "pt", "pt"],
    [["pt-BR"], "en", "en"],
    [["en-US"], "es", "es"],
  ])("navegador %j, salvo %s → site em %s", (languages, saved, expected) => {
    browser(...languages);
    if (saved) localStorage.setItem("cadife_locale", saved);
    renderSite();
    expectWholeSiteIn(expected);
  });

  it("preferência salva inválida e storage bloqueado não deixam a página misturada", () => {
    browser("en-US");
    localStorage.setItem("cadife_locale", "fr");
    renderSite();
    expectWholeSiteIn("en");
    cleanup();

    const blocked = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    browser("es-AR");
    renderSite();
    expectWholeSiteIn("es");
    choose(/English/);
    expectWholeSiteIn("en");
  });

  it("confirmar o idioma detectado o mantém mesmo que o navegador mude depois", () => {
    browser("es-ES");
    renderSite();
    choose(/Español/);
    cleanup();
    browser("en-US");
    renderSite();
    expectWholeSiteIn("es");
  });

  it("a troca pelo menu mobile atualiza a página inteira", () => {
    browser("en-US");
    renderSite();
    fireEvent.click(screen.getByRole("button", { name: /open navigation menu/i }));
    const selectors = screen
      .getAllByRole("button", { name: /selected language/i })
      .filter((button) => button.getAttribute("aria-haspopup") === "listbox");
    // jsdom não faz hit testing: fixa o empilhamento que mantém as opções tocáveis.
    expect(selectors.at(-1)!.closest("header > div.z-10")).not.toBeNull();
    fireEvent.click(selectors.at(-1)!);
    fireEvent.click(screen.getByRole("option", { name: /Español/ }));
    expectWholeSiteIn("es");
  });

  it("a troca manual PT → EN → ES → PT atualiza tudo e sobrevive a um novo acesso", () => {
    const track = vi.spyOn(analytics, "trackEvent");
    browser("pt-BR");
    renderSite();
    expect(track).not.toHaveBeenCalledWith("language_change", expect.anything());

    for (const [option, locale] of [
      [/English/, "en"],
      [/Español/, "es"],
      [/Português/, "pt"],
    ] as const) {
      choose(option);
      expectWholeSiteIn(locale);
      expect(localStorage.getItem("cadife_locale")).toBe(locale);
    }

    choose(/English/);
    cleanup();
    renderSite();
    expectWholeSiteIn("en");
  });
});
