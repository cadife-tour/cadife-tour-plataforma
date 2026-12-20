import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { usePathname } from "next/navigation";
import type * as NavigationModule from "next/navigation";
import { LocaleProvider, useLocale } from "@/core/i18n/LocaleContext";
import { DestinationLanding } from "@/features/destinations/DestinationLanding/DestinationLanding";
import { getDestinationLanding } from "@/content/destinations";
import { destinationLocaleFromPath } from "@/core/routing/destinations";
import { useGpuCapability } from "@/features/visual-journey/hooks/useGpuCapability";

vi.mock("next/navigation", async (importOriginal) => {
  const actual = await importOriginal<typeof NavigationModule>();
  return { ...actual, usePathname: vi.fn(() => "/") };
});

vi.mock("@/features/visual-journey/hooks/useGpuCapability", () => ({
  useGpuCapability: vi.fn(),
}));

const pathname = vi.mocked(usePathname);
const capability = vi.mocked(useGpuCapability);

function LocaleProbe() {
  const { locale } = useLocale();
  return <p>locale:{locale}</p>;
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.lang = "pt-BR";
  pathname.mockReturnValue("/");
  capability.mockReturnValue({
    canRender3D: true,
    isReducedMotion: false,
    isSaveData: false,
    isConstrainedDevice: false,
    hasWebGL: true,
    effectiveDpr: 1,
  });
});

describe("Idioma da landing é o da rota (#48)", () => {
  it("reconhece o idioma implícito na URL de destino", () => {
    expect(destinationLocaleFromPath("/destinos/chile")).toBe("pt");
    expect(destinationLocaleFromPath("/en/destinos/chile")).toBe("en");
    expect(destinationLocaleFromPath("/es/destinos/chile")).toBe("es");
    expect(destinationLocaleFromPath("/")).toBeNull();
    expect(destinationLocaleFromPath("/preferencias-de-cookies")).toBeNull();
  });

  it("mantém a landing PT em português mesmo com preferência EN salva", async () => {
    pathname.mockReturnValue("/destinos/chile");
    localStorage.setItem("cadife_locale", "en");

    render(
      <LocaleProvider>
        <LocaleProbe />
        <DestinationLanding slug="chile" locale="pt" />
      </LocaleProvider>
    );

    const copy = getDestinationLanding("chile")?.copy.pt;
    expect(screen.getByText("locale:pt")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(copy?.h1 ?? "");
    await waitFor(() => expect(document.documentElement.lang).toBe("pt-BR"));
  });

  it("mantém a landing EN em inglês mesmo com preferência PT salva", () => {
    pathname.mockReturnValue("/en/destinos/chile");
    localStorage.setItem("cadife_locale", "pt");

    render(
      <LocaleProvider initialLocale="en" syncDocumentLanguage={false}>
        <LocaleProbe />
      </LocaleProvider>
    );

    expect(screen.getByText("locale:en")).toBeInTheDocument();
  });

  it("fora de landing a preferência salva continua valendo", async () => {
    pathname.mockReturnValue("/");
    localStorage.setItem("cadife_locale", "en");

    render(
      <LocaleProvider>
        <LocaleProbe />
      </LocaleProvider>
    );

    await waitFor(() => expect(screen.getByText("locale:en")).toBeInTheDocument());
  });

  it("grava o idioma prefixado para a volta à home continuar nesse idioma", async () => {
    pathname.mockReturnValue("/es/destinos/chile");

    const first = render(
      <LocaleProvider initialLocale="es" syncDocumentLanguage={false}>
        <LocaleProbe />
      </LocaleProvider>
    );

    await waitFor(() => expect(localStorage.getItem("cadife_locale")).toBe("es"));
    first.unmount();

    // Home não tem URL por idioma: a preferência gravada é o que mantém o ES.
    pathname.mockReturnValue("/");
    render(
      <LocaleProvider>
        <LocaleProbe />
      </LocaleProvider>
    );
    await waitFor(() => expect(screen.getByText("locale:es")).toBeInTheDocument());
  });

  it("landing PT não sobrescreve a preferência salva do visitante", async () => {
    pathname.mockReturnValue("/destinos/chile");
    localStorage.setItem("cadife_locale", "en");

    render(
      <LocaleProvider>
        <LocaleProbe />
      </LocaleProvider>
    );

    expect(screen.getByText("locale:pt")).toBeInTheDocument();
    expect(localStorage.getItem("cadife_locale")).toBe("en");
  });
});
