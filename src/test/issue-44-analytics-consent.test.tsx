import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import {
  CONSENT_POLICY_VERSION,
  CONSENT_STORAGE_KEY,
  acceptAllConsent,
  clearConsent,
  getConsentChoices,
  hasAnalyticsConsent,
  hasConsent,
  readConsent,
  rejectAllConsent,
  saveConsent,
  subscribeConsent,
} from "@/core/consent";
import { getAnalyticsConfig } from "@/core/analytics/config";
import { trackEvent } from "@/core/analytics";
import { AnalyticsScript } from "@/core/analytics/AnalyticsScript";
import { ConsentBanner } from "@/features/marketing/CookiesPreferences/ConsentBanner";
import { CookiesPreferencesView } from "@/features/marketing/CookiesPreferences/CookiesPreferencesView";
import { Header } from "@/features/marketing/Header/Header";
import { Footer } from "@/features/marketing/Footer/Footer";
import { ContactSection } from "@/features/marketing/ContactSection/ContactSection";
import { WhatsAppCta } from "@/shared/ui/WhatsAppCta";
import * as analytics from "@/core/analytics";

vi.mock("next/script", async () => {
  const React = await import("react");
  return {
    default: function MockScript(props: { src: string; id?: string }) {
      return React.createElement("script", {
        "data-testid": "mock-umami-script",
        id: props.id,
        "data-src": props.src,
      });
    },
  };
});

const UMAMI_ENV = {
  NEXT_PUBLIC_ANALYTICS_PROVIDER: "umami",
  NEXT_PUBLIC_UMAMI_WEBSITE_ID: "site-test",
};

beforeEach(() => {
  localStorage.clear();
  delete window.umamiConfig;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  clearConsent();
  localStorage.clear();
  delete window.umamiConfig;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("Issue #44 — consentimento local (Rota A)", () => {
  it("inicia tudo negado, sem registro e sem consentimento de analytics", () => {
    expect(readConsent()).toBeNull();
    expect(getConsentChoices()).toEqual({
      preferences: false,
      analytics: false,
      marketing: false,
    });
    expect(hasConsent("analytics")).toBe(false);
    expect(hasAnalyticsConsent()).toBe(false);
  });

  it("salva escolhas com versão e data, permite aceitar/rejeitar e revogar", () => {
    const accepted = acceptAllConsent();
    expect(accepted.persisted).toBe(true);
    expect(accepted.record.version).toBe(CONSENT_POLICY_VERSION);
    expect(accepted.record.choices).toEqual({
      preferences: true,
      analytics: true,
      marketing: true,
    });
    expect(new Date(accepted.record.updatedAt).toString()).not.toBe("Invalid Date");
    expect(readConsent()).toEqual(accepted.record);
    expect(hasConsent("analytics")).toBe(true);

    const partial = saveConsent({ analytics: true });
    expect(partial.persisted).toBe(true);
    expect(partial.record.choices).toEqual({
      preferences: false,
      analytics: true,
      marketing: false,
    });
    expect(hasConsent("analytics")).toBe(true);
    expect(hasConsent("preferences")).toBe(false);

    const rejected = rejectAllConsent();
    expect(rejected.persisted).toBe(true);
    expect(rejected.record.choices).toEqual({
      preferences: false,
      analytics: false,
      marketing: false,
    });
    expect(hasAnalyticsConsent()).toBe(false);

    clearConsent();
    expect(readConsent()).toBeNull();
  });

  it("mantém a revogação ativa na página e informa falha quando o armazenamento recusa a gravação", () => {
    expect(acceptAllConsent().persisted).toBe(true);
    expect(hasAnalyticsConsent()).toBe(true);

    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    });

    const result = rejectAllConsent();
    expect(result.persisted).toBe(false);
    expect(result.record.choices).toEqual({
      preferences: false,
      analytics: false,
      marketing: false,
    });
    // Mesmo sem conseguir gravar, a revogação bloqueia imediatamente nesta página
    // e o registro antigo é removido para o próximo carregamento cair no padrão negado.
    expect(hasAnalyticsConsent()).toBe(false);
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();

    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_PROVIDER", "umami");
    vi.stubEnv("NEXT_PUBLIC_UMAMI_WEBSITE_ID", "site-test");
    const track = vi.fn();
    vi.stubGlobal("umami", { track });
    trackEvent("whatsapp_conversion", { cta_location: "footer", locale: "pt" });
    expect(track).not.toHaveBeenCalled();

    setItem.mockRestore();
  });

  it("mantém a revogação em memória mesmo quando gravar e remover o registro falham", () => {
    expect(acceptAllConsent().persisted).toBe(true);
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    });
    const removeItem = vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new DOMException("SecurityError", "SecurityError");
    });

    const result = rejectAllConsent();
    expect(result.persisted).toBe(false);
    expect(hasAnalyticsConsent()).toBe(false);
    expect(readConsent()?.choices.analytics).toBe(false);

    setItem.mockRestore();
    removeItem.mockRestore();
  });

  it("ignora registro inválido ou de versão anterior e volta ao padrão negado", () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, "{quebrado");
    expect(readConsent()).toBeNull();

    localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        version: CONSENT_POLICY_VERSION - 1,
        choices: { preferences: true, analytics: true, marketing: true },
        updatedAt: new Date().toISOString(),
      })
    );
    expect(readConsent()).toBeNull();
    expect(hasAnalyticsConsent()).toBe(false);
  });

  it("notifica assinantes quando o consentimento muda", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeConsent(listener);
    saveConsent({ analytics: true });
    expect(listener).toHaveBeenCalledTimes(1);
    clearConsent();
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it("só configura e envia eventos para Umami quando provider/website ID existem e analytics foi aceito", () => {
    expect(getAnalyticsConfig({})).toBeNull();
    expect(getAnalyticsConfig({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "plausible" })).toBeNull();
    expect(getAnalyticsConfig({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "umami" })).toBeNull();
    expect(
      getAnalyticsConfig({
        NEXT_PUBLIC_ANALYTICS_PROVIDER: "umami",
        NEXT_PUBLIC_UMAMI_WEBSITE_ID: "site",
        NEXT_PUBLIC_UMAMI_SCRIPT_URL: "javascript:alert(1)",
      })
    ).toBeNull();

    expect(
      getAnalyticsConfig({
        NEXT_PUBLIC_ANALYTICS_PROVIDER: "umami",
        NEXT_PUBLIC_UMAMI_WEBSITE_ID: "site",
      })
    ).toEqual({
      provider: "umami",
      scriptUrl: "https://cloud.umami.is/script.js",
      hostUrl: "https://cloud.umami.is",
      websiteId: "site",
    });

    expect(
      getAnalyticsConfig({
        NEXT_PUBLIC_ANALYTICS_PROVIDER: "umami",
        NEXT_PUBLIC_UMAMI_WEBSITE_ID: "site",
        NEXT_PUBLIC_UMAMI_SCRIPT_URL: "https://analytics.example.com/script.js",
        NEXT_PUBLIC_UMAMI_DOMAINS: "cadifetour.com.br, www.cadifetour.com.br",
      })
    ).toMatchObject({
      hostUrl: "https://analytics.example.com",
      domains: ["cadifetour.com.br", "www.cadifetour.com.br"],
    });
  });

  it("bloqueia trackEvent antes do consentimento e envia pelo adapter único depois", () => {
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_PROVIDER", "umami");
    vi.stubEnv("NEXT_PUBLIC_UMAMI_WEBSITE_ID", "site-test");
    const track = vi.fn();
    const gtag = vi.fn();
    vi.stubGlobal("umami", { track });
    vi.stubGlobal("gtag", gtag);

    trackEvent("whatsapp_conversion", {
      destination: "Chile",
      cta_location: "destination_landing",
      locale: "pt",
    });
    expect(track).not.toHaveBeenCalled();
    expect(gtag).not.toHaveBeenCalled();

    saveConsent({ analytics: true });
    trackEvent("whatsapp_conversion", {
      destination: "Chile",
      cta_location: "destination_landing",
      locale: "pt",
    });
    expect(track).toHaveBeenCalledWith("whatsapp_conversion", {
      destination: "Chile",
      cta_location: "destination_landing",
      locale: "pt",
    });
    expect(gtag).not.toHaveBeenCalled();

    rejectAllConsent();
    trackEvent("whatsapp_conversion", { cta_location: "footer", locale: "pt" });
    expect(track).toHaveBeenCalledTimes(1);
  });

  it("envia whatsapp_conversion com contexto somente depois do consentimento nos três CTAs principais", () => {
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_PROVIDER", "umami");
    vi.stubEnv("NEXT_PUBLIC_UMAMI_WEBSITE_ID", "site-test");
    const track = vi.fn();
    vi.stubGlobal("umami", { track });

    const { unmount: unmountHeader } = render(
      <LocaleProvider initialLocale="pt">
        <Header />
      </LocaleProvider>
    );
    const headerCta = screen.getAllByRole("link", { name: /planeje sua viagem/i })[0]!;
    fireEvent.click(headerCta);
    expect(track).not.toHaveBeenCalled();
    saveConsent({ analytics: true });
    fireEvent.click(headerCta);
    expect(track).toHaveBeenCalledWith("whatsapp_conversion", {
      cta_location: "header_nav",
      locale: "pt",
    });
    unmountHeader();

    track.mockClear();
    const { unmount: unmountHero } = render(
      <LocaleProvider initialLocale="pt">
        <WhatsAppCta
          destination="chile"
          destinationTitle="Chile"
          context="destination"
          source="hero_chile_destination"
        >
          Quero conhecer esta opção
        </WhatsAppCta>
      </LocaleProvider>
    );
    fireEvent.click(screen.getByRole("link", { name: /conversar sobre chile/i }));
    expect(track).toHaveBeenCalledWith("whatsapp_conversion", {
      cta_location: "hero_chile_destination",
      destination: "Chile",
      locale: "pt",
    });
    unmountHero();

    track.mockClear();
    render(
      <LocaleProvider initialLocale="pt">
        <ContactSection />
      </LocaleProvider>
    );
    fireEvent.click(screen.getByRole("link", { name: /fale com a cadife tour/i }));
    expect(track).toHaveBeenCalledWith("whatsapp_conversion", {
      cta_location: "faq_banner",
      locale: "pt",
    });
  });

  it("não renderiza o script do Umami antes do aceite e bloqueia envios após revogar", async () => {
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_PROVIDER", UMAMI_ENV.NEXT_PUBLIC_ANALYTICS_PROVIDER);
    vi.stubEnv("NEXT_PUBLIC_UMAMI_WEBSITE_ID", UMAMI_ENV.NEXT_PUBLIC_UMAMI_WEBSITE_ID);

    render(<AnalyticsScript />);
    expect(screen.queryByTestId("mock-umami-script")).toBeNull();
    expect(window.umamiConfig).toBeUndefined();

    act(() => {
      saveConsent({ analytics: true });
    });

    await waitFor(() => expect(screen.getByTestId("mock-umami-script")).toBeInTheDocument());
    expect(screen.getByTestId("mock-umami-script")).toHaveAttribute(
      "data-src",
      "https://cloud.umami.is/script.js"
    );
    expect(window.umamiConfig?.websiteId).toBe("site-test");
    expect(window.umamiConfig?.saltRotation).toBe("daily");
    expect(window.umamiConfig?.excludeSearch).toBe(true);
    expect(window.umamiConfig?.performance).toBe(false);
    expect(window.umamiConfig?.errors).toBe(false);
    expect(window.umamiConfig?.beforeSend?.("event", { name: "teste" })).toEqual({
      name: "teste",
    });

    act(() => {
      rejectAllConsent();
    });
    expect(window.umamiConfig?.beforeSend?.("event", { name: "teste" })).toBe(false);
  });
});

describe("Issue #44 — banner e central de preferências", () => {
  it("mostra o banner sem decisão, rejeita com botões equivalentes e não reaparece", async () => {
    render(
      <LocaleProvider initialLocale="pt">
        <ConsentBanner />
      </LocaleProvider>
    );

    expect(await screen.findByRole("heading", { name: "Sua privacidade" })).toBeInTheDocument();
    const accept = screen.getByRole("button", { name: "Aceitar todos" });
    const reject = screen.getByRole("button", { name: "Rejeitar não essenciais" });
    expect(accept).toHaveClass("bg-brand-primary");
    expect(reject).toHaveClass("bg-brand-primary");
    expect(screen.getByRole("link", { name: "Personalizar preferências" })).toHaveAttribute(
      "href",
      "/preferencias-de-cookies"
    );

    fireEvent.click(reject);
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: "Sua privacidade" })).toBeNull()
    );
    expect(readConsent()?.choices).toEqual({
      preferences: false,
      analytics: false,
      marketing: false,
    });
  });

  it("aceita todos pelo banner em EN/ES e persiste no armazenamento local", async () => {
    const { unmount } = render(
      <LocaleProvider initialLocale="en">
        <ConsentBanner />
      </LocaleProvider>
    );
    expect(await screen.findByText("Your privacy")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Accept all" }));
    expect(readConsent()?.choices).toEqual({ preferences: true, analytics: true, marketing: true });
    unmount();

    localStorage.clear();
    render(
      <LocaleProvider initialLocale="es">
        <ConsentBanner />
      </LocaleProvider>
    );
    expect(await screen.findByText("Su privacidad")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Aceptar todos" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rechazar no esenciales" })).toBeInTheDocument();
  });

  it("avisa no banner quando não consegue salvar a escolha no navegador", async () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    });
    render(
      <LocaleProvider initialLocale="pt">
        <ConsentBanner />
      </LocaleProvider>
    );

    expect(await screen.findByRole("heading", { name: "Sua privacidade" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Aceitar todos" }));

    expect(screen.getByRole("alert")).toHaveTextContent(/não foi possível salvar neste navegador/i);
    expect(screen.getByRole("heading", { name: "Sua privacidade" })).toBeInTheDocument();
    setItem.mockRestore();
  });

  it("central de preferências salva escolhas granulares e permite revogar", async () => {
    render(
      <LocaleProvider initialLocale="pt">
        <CookiesPreferencesView />
      </LocaleProvider>
    );

    const switches = screen.getAllByRole("switch");
    expect(switches).toHaveLength(3);
    expect(readConsent()).toBeNull();

    const analyticsSwitch = screen.getByRole("switch", {
      name: /permitir 3\.3\. cookies de análise/i,
    });
    fireEvent.click(analyticsSwitch);
    fireEvent.click(screen.getByRole("button", { name: "Salvar preferências" }));

    expect(screen.getByText("Preferências salvas.")).toBeInTheDocument();
    expect(readConsent()?.choices).toEqual({
      preferences: false,
      analytics: true,
      marketing: false,
    });

    fireEvent.click(screen.getByRole("button", { name: "Rejeitar não essenciais" }));
    expect(readConsent()?.choices).toEqual({
      preferences: false,
      analytics: false,
      marketing: false,
    });
  });

  it("mostra erro de gravação e ainda revoga imediatamente na central", async () => {
    expect(saveConsent({ analytics: true }).persisted).toBe(true);
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    });

    render(
      <LocaleProvider initialLocale="pt">
        <CookiesPreferencesView />
      </LocaleProvider>
    );

    const analyticsSwitch = screen.getByRole("switch", {
      name: /permitir 3\.3\. cookies de análise/i,
    });
    expect(analyticsSwitch).toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: "Rejeitar não essenciais" }));

    expect(screen.getByText(/não foi possível salvar neste navegador/i)).toBeInTheDocument();
    expect(screen.queryByText("Preferências salvas.")).toBeNull();
    expect(hasAnalyticsConsent()).toBe(false);
    expect(analyticsSwitch).not.toBeChecked();

    setItem.mockRestore();
  });

  it("registra cliques de navegação entre seções no Header e no Footer", () => {
    const spy = vi.spyOn(analytics, "trackEvent");

    const { unmount } = render(
      <LocaleProvider initialLocale="pt">
        <Header />
      </LocaleProvider>
    );
    fireEvent.click(screen.getAllByRole("link", { name: "Viagens" })[0]!);
    expect(spy).toHaveBeenCalledWith("section_navigation", {
      section_id: "destinos",
      source: "header",
      locale: "pt",
    });
    unmount();

    spy.mockClear();
    render(
      <LocaleProvider initialLocale="en">
        <Footer />
      </LocaleProvider>
    );
    fireEvent.click(screen.getByRole("link", { name: "About Us" }));
    expect(spy).toHaveBeenCalledWith("section_navigation", {
      section_id: "agencia",
      source: "footer",
      locale: "en",
    });
  });
});
