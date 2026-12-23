import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { destinationLabel, destinationPages } from "@/content/destinationPages";
import { destinationPath } from "@/core/routing/destinations";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { DestinationLinks } from "@/features/destinations/DestinationLinks";
import { DestinationsSection } from "@/features/destinations/DestinationsSection/DestinationsSection";

afterEach(cleanup);

const inLocale = (locale: "pt" | "en" | "es", ui: React.ReactNode) =>
  render(<LocaleProvider initialLocale={locale}>{ui}</LocaleProvider>);

describe("CR-01 — título em espanhol", () => {
  it("usa a conjunção 'y'", () => {
    inLocale("es", <DestinationsSection />);
    expect(screen.getByText("Destinos y Itinerarios Personalizados")).toBeTruthy();
    expect(screen.queryByText(/Destinos e Itinerarios/)).toBeNull();
  });
});

describe("CR-04 — fallback dos rótulos de destinos", () => {
  const labels = {
    pt: { chile: "Chile PT", peru: "Peru PT", italia: " " },
    en: { chile: "Chile EN", peru: "", italia: "   " },
    es: {},
  } as never;

  it("prefere o idioma selecionado", () => {
    expect(destinationLabel("en", "chile", "Chile", labels)).toBe("Chile EN");
  });
  it("cai para português quando ausente ou vazio", () => {
    expect(destinationLabel("es", "chile", "Chile", labels)).toBe("Chile PT");
    expect(destinationLabel("en", "peru", "Peru", labels)).toBe("Peru PT");
  });
  it("cai para o nome canônico quando o português também falta", () => {
    expect(destinationLabel("en", "italia", "Itália", labels)).toBe("Itália");
    expect(destinationLabel("es", "naoexiste", "Canônico", labels)).toBe("Canônico");
  });
  it("todos os links reais têm texto, respeitam o idioma e o Rio mantém o nome da cidade", () => {
    for (const locale of ["pt", "en", "es"] as const) {
      const { container } = inLocale(locale, <DestinationLinks />);
      const links = [...container.querySelectorAll("a")];
      expect(links.map((a) => a.getAttribute("href"))).toEqual(
        destinationPages.map((p) => destinationPath(p.slug, locale))
      );
      links.forEach((a) => expect(a.textContent?.trim()).toBeTruthy());
      expect(
        container.querySelector(`a[href="${destinationPath("rio-de-janeiro", locale)}"]`)
          ?.textContent
      ).toBe("Rio de Janeiro");
      cleanup();
    }
  });
});
