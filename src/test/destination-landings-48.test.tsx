import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { useGpuCapability } from "@/core/device/useGpuCapability";
import { DestinationLanding } from "@/features/destinations/DestinationLanding/DestinationLanding";
import { destinationLandings, getDestinationLanding } from "@/content/destinations";
import { destinationPages, destinationLabel } from "@/content/destinationPages";
import {
  destinationAlternates,
  destinationPath,
  destinationSlugFromPath,
  localeFromPathname,
} from "@/core/routing/destinations";
import { generateMetadata as ptMetadata } from "@/app/(site)/destinos/[destination]/page";
import { generateMetadata as intlMetadata } from "@/app/(intl)/[locale]/destinos/[destination]/page";
import sitemap from "@/app/sitemap";
import nextConfig from "../../next.config";
import type { Locale } from "@/content/types";

vi.mock("@/core/device/useGpuCapability", () => ({
  useGpuCapability: vi.fn(),
}));

const capability = vi.mocked(useGpuCapability);
const locales: Locale[] = ["pt", "en", "es"];

function renderLanding(slug: string, locale: Locale) {
  return render(
    <LocaleProvider initialLocale={locale}>
      <DestinationLanding slug={slug} locale={locale} />
    </LocaleProvider>
  );
}

beforeEach(() => {
  capability.mockReturnValue({
    canRender3D: true,
    isReducedMotion: false,
    isSaveData: false,
    isConstrainedDevice: false,
    hasWebGL: true,
    effectiveDpr: 1,
  });
});

describe("Landings de destino — cobertura de conteúdo (#48 / #53)", () => {
  it("publica conteúdo nos três idiomas para todas as rotas de destino", () => {
    expect(destinationLandings.map((item) => item.slug).sort()).toEqual(
      destinationPages.map((item) => item.slug).sort()
    );

    for (const page of destinationPages) {
      const landing = getDestinationLanding(page.slug);
      expect(landing, page.slug).toBeDefined();
      for (const locale of locales) {
        const copy = landing?.copy[locale];
        expect(copy, `${page.slug}/${locale}`).toBeDefined();
        expect(copy?.h1.trim().length).toBeGreaterThan(20);
        expect(copy?.intro.length).toBeGreaterThanOrEqual(2);
        expect(copy?.experiences.items.length).toBeGreaterThanOrEqual(3);
        expect(copy?.faq.items.length).toBeGreaterThanOrEqual(2);
        expect(copy?.meta.description.length).toBeGreaterThanOrEqual(80);
      }
    }
  });

  it("não reutiliza título, descrição, H1 ou introdução entre destinos", () => {
    for (const locale of locales) {
      const titles = new Set<string>();
      const descriptions = new Set<string>();
      const h1s = new Set<string>();
      const intros = new Set<string>();

      for (const landing of destinationLandings) {
        const copy = landing.copy[locale];
        titles.add(copy.meta.title);
        descriptions.add(copy.meta.description);
        h1s.add(copy.h1);
        intros.add(copy.intro[0] ?? "");
      }

      expect(titles.size).toBe(destinationLandings.length);
      expect(descriptions.size).toBe(destinationLandings.length);
      expect(h1s.size).toBe(destinationLandings.length);
      expect(intros.size).toBe(destinationLandings.length);
    }
  });

  it("não repete títulos de experiência nem perguntas de FAQ entre destinos", () => {
    for (const locale of locales) {
      const highlights = new Map<string, string>();
      const questions = new Map<string, string>();

      for (const landing of destinationLandings) {
        const copy = landing.copy[locale];

        for (const item of copy.experiences.items) {
          const previous = highlights.get(item.title);
          expect(
            previous,
            `${locale}: "${item.title}" em ${landing.slug} e ${previous}`
          ).toBeUndefined();
          highlights.set(item.title, landing.slug);
        }
        for (const item of copy.faq.items) {
          const previous = questions.get(item.question);
          expect(
            previous,
            `${locale}: "${item.question}" em ${landing.slug} e ${previous}`
          ).toBeUndefined();
          questions.set(item.question, landing.slug);
        }
      }
    }
  });

  it("relaciona destinos existentes sem autoreferência", () => {
    const slugs = new Set(destinationPages.map((page) => page.slug));

    for (const landing of destinationLandings) {
      expect(landing.related.length).toBeGreaterThan(0);
      expect(landing.related).not.toContain(landing.slug);
      for (const slug of landing.related) expect(slugs.has(slug), slug).toBe(true);
    }
  });
});

describe("Landings de destino — rotas e idiomas (#49)", () => {
  it("mantém PT na raiz e prefixa EN/ES", () => {
    expect(destinationPath("chile")).toBe("/destinos/chile");
    expect(destinationPath("chile", "pt")).toBe("/destinos/chile");
    expect(destinationPath("chile", "en")).toBe("/en/destinos/chile");
    expect(destinationPath("chile", "es")).toBe("/es/destinos/chile");
  });

  it("expõe hreflang PT/EN/ES com x-default em PT", () => {
    expect(destinationAlternates("peru")).toEqual({
      "pt-BR": "/destinos/peru",
      en: "/en/destinos/peru",
      es: "/es/destinos/peru",
      "x-default": "/destinos/peru",
    });
  });

  it("lê idioma e slug da rota", () => {
    expect(localeFromPathname("/es/destinos/peru")).toBe("es");
    expect(localeFromPathname("/destinos/peru")).toBe("pt");
    expect(localeFromPathname("/en/destinos/peru?x=1")).toBe("en");
    expect(destinationSlugFromPath("/en/destinos/portugal")).toBe("portugal");
    expect(destinationSlugFromPath("/destinos/portugal/")).toBe("portugal");
    expect(destinationSlugFromPath("/")).toBeNull();
    expect(destinationSlugFromPath("/preferencias-de-cookies")).toBeNull();
  });

  it("redireciona aliases de raiz para a convenção /destinos", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    const bySource = new Map(redirects.map((rule) => [rule.source, rule.destination]));

    expect(bySource.get("/chile")).toBe("/destinos/chile");
    expect(bySource.get("/resorts")).toBe("/destinos/resorts");
    expect(bySource.get("/rio-de-janeiro")).toBe("/destinos/rio-de-janeiro");
    // `brasil` é alias de país e leva à landing publicada.
    expect(bySource.get("/brasil")).toBe("/destinos/rio-de-janeiro");
    expect(redirects).toHaveLength(destinationPages.length + 1);
    for (const rule of redirects) expect(rule.permanent).toBe(true);
  });
});

describe("Landings de destino — metadata e SEO técnico (#52)", () => {
  it("gera canonical e hreflang do português", async () => {
    const params = Promise.resolve({ destination: "chile" });
    const metadata = await ptMetadata({ params });

    expect(metadata.alternates?.canonical).toBe("/destinos/chile");
    expect(metadata.alternates?.languages).toEqual(destinationAlternates("chile"));
  });

  it("gera canonical e hreflang do inglês e do espanhol", async () => {
    const en = await intlMetadata({
      params: Promise.resolve({ locale: "en", destination: "chile" }),
    });
    const es = await intlMetadata({
      params: Promise.resolve({ locale: "es", destination: "chile" }),
    });

    expect(en.alternates?.canonical).toBe("/en/destinos/chile");
    expect(en.alternates?.languages).toEqual(destinationAlternates("chile"));
    expect(en.title).toBe(getDestinationLanding("chile")?.copy.en.meta.title);
    expect(es.alternates?.canonical).toBe("/es/destinos/chile");
    expect(es.title).toBe(getDestinationLanding("chile")?.copy.es.meta.title);
    expect(en.title).not.toBe(es.title);
  });

  it("completa Open Graph e Twitter por destino e idioma", async () => {
    const pt = await ptMetadata({ params: Promise.resolve({ destination: "peru" }) });
    const en = await intlMetadata({
      params: Promise.resolve({ locale: "en", destination: "peru" }),
    });
    const es = await intlMetadata({
      params: Promise.resolve({ locale: "es", destination: "peru" }),
    });
    const copy = getDestinationLanding("peru")?.copy;
    const still = "/assets/og/peru.jpg";
    const socialImage = (locale: "pt" | "en" | "es") => ({
      url: still,
      width: 1200,
      height: 630,
      type: "image/jpeg",
      alt: copy?.[locale].meta.title,
    });

    expect(pt.openGraph?.images).toEqual([socialImage("pt")]);
    expect(en.openGraph?.images).toEqual([socialImage("en")]);
    expect(es.openGraph?.images).toEqual([socialImage("es")]);

    for (const [metadata, locale] of [
      [pt, "pt"],
      [en, "en"],
      [es, "es"],
    ] as const) {
      expect(metadata.twitter).toMatchObject({
        card: "summary_large_image",
        title: copy?.[locale].meta.title,
        description: copy?.[locale].meta.description,
        images: [socialImage(locale)],
      });
    }

    expect(en.twitter?.title).not.toBe(es.twitter?.title);
  });

  it("inclui as três variantes de idioma no sitemap", () => {
    const entries = sitemap();
    const chile = entries.find((entry) => entry.url.endsWith("/destinos/chile"));
    const chileEn = entries.find((entry) => entry.url.endsWith("/en/destinos/chile"));
    const chileEs = entries.find((entry) => entry.url.endsWith("/es/destinos/chile"));

    expect(chile).toBeDefined();
    expect(chileEn).toBeDefined();
    expect(chileEs).toBeDefined();
    expect(chile?.alternates?.languages).toMatchObject({
      "pt-BR": "https://cadifetour.com.br/destinos/chile",
      en: "https://cadifetour.com.br/en/destinos/chile",
      es: "https://cadifetour.com.br/es/destinos/chile",
      "x-default": "https://cadifetour.com.br/destinos/chile",
    });
    // home + preferências de cookies + três idiomas por destino
    expect(entries).toHaveLength(2 + destinationPages.length * 3);
  });
});

describe("Landings de destino — HTML indexável (#50)", () => {
  it("renderiza H1 único, conteúdo e breadcrumb em HTML", () => {
    const copy = getDestinationLanding("chile")?.copy.pt;
    renderLanding("chile", "pt");

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(copy?.h1 ?? "");

    expect(screen.getByRole("heading", { name: copy?.experiences.title })).toBeInTheDocument();
    for (const item of copy?.experiences.items ?? []) {
      expect(screen.getByRole("heading", { name: item.title })).toBeInTheDocument();
    }
    for (const item of copy?.faq.items ?? []) {
      expect(screen.getByText(item.question)).toBeInTheDocument();
    }

    const breadcrumb = screen.getByRole("navigation", { name: "Você está aqui" });
    expect(within(breadcrumb).getByText("Início")).toBeInTheDocument();
    expect(within(breadcrumb).getByText("Chile")).toBeInTheDocument();
  });

  it("publica BreadcrumbList estruturado", () => {
    renderLanding("chile", "pt");
    const script = document.querySelector('script[type="application/ld+json"]');
    const data = JSON.parse(script?.innerHTML ?? "{}");

    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement).toHaveLength(3);
    expect(data.itemListElement[2].name).toBe("Chile");
    expect(data.itemListElement[2].item).toMatch(/\/destinos\/chile$/);
  });

  it("serve o conteúdo no idioma da rota, sem fallback silencioso", () => {
    const en = getDestinationLanding("peru")?.copy.en;
    const pt = getDestinationLanding("peru")?.copy.pt;
    renderLanding("peru", "en");

    expect(screen.getByRole("heading", { name: en?.experiences.title })).toBeInTheDocument();
    expect(screen.queryByText(pt?.intro[0] ?? "")).not.toBeInTheDocument();
  });

  it("usa CTA contextual de WhatsApp por destino", () => {
    const chileCopy = getDestinationLanding("chile")?.copy.pt;
    const chile = renderLanding("chile", "pt");
    const chileCta = screen.getByRole("link", {
      name: `${chileCopy?.cta.label} no WhatsApp (abre em nova aba)`,
    });
    expect(chileCta.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/5547996714510/);
    chile.unmount();

    const peruCopy = getDestinationLanding("peru")?.copy.pt;
    renderLanding("peru", "pt");
    const peruCta = screen.getByRole("link", {
      name: `${peruCopy?.cta.label} no WhatsApp (abre em nova aba)`,
    });
    expect(peruCta.getAttribute("href")).not.toBe(chileCta.getAttribute("href"));
  });

  it("liga destinos relacionados com âncoras descritivas", () => {
    renderLanding("chile", "pt");
    const landing = getDestinationLanding("chile");
    const relatedTitle = screen.getByRole("heading", { name: "Destinos relacionados" });
    expect(relatedTitle).toBeInTheDocument();

    for (const slug of landing?.related ?? []) {
      const page = destinationPages.find((candidate) => candidate.slug === slug);
      const label = page && destinationLabel("pt", page.scene, page.name);
      const link = screen.getByRole("link", { name: label ?? slug });
      expect(link.getAttribute("href")).toBe(destinationPath(slug, "pt"));
    }
  });
});
