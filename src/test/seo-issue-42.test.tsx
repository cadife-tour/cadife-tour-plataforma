import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { metadata as rootMetadata } from "@/app/(site)/layout";
import { generateMetadata as ptMetadata } from "@/app/(site)/destinos/[destination]/page";
import { generateMetadata as intlMetadata } from "@/app/(intl)/[locale]/destinos/[destination]/page";
import { metadata as cookiesMetadata } from "@/app/(site)/preferencias-de-cookies/page";
import { metadata as home2Metadata } from "@/app/(site)/home-2/page";
import { metadata as designSystemMetadata } from "@/app/(site)/design-system/page";
import { metadata as demoEscapeMetadata } from "@/app/(site)/demo-escape/layout";
import { metadata as cursorPocMetadata } from "@/app/(site)/cursor-reveal-poc/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { SiteStructuredData, buildSiteStructuredData } from "@/app/_components/SiteStructuredData";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { destinationPages } from "@/content/destinationPages";
import { getDestinationLanding } from "@/content/destinations";
import { institutionalInfo } from "@/content/data";
import { destinationAlternates, destinationPath } from "@/core/routing/destinations";
import {
  DEFAULT_SOCIAL_IMAGE,
  SITE_ORIGIN,
  SITE_URL,
  absoluteUrl,
} from "@/shared/layout/rootMetadata";
import { useGpuCapability } from "@/core/device/useGpuCapability";
import { DestinationLanding } from "@/features/destinations/DestinationLanding/DestinationLanding";
import { HeroSection } from "@/features/marketing/HeroSection/HeroSection";
import { DestinationsSection } from "@/features/destinations/DestinationsSection/DestinationsSection";
import { HowItWorksSection } from "@/features/marketing/HowItWorksSection/HowItWorksSection";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";
import { FaqAndCtaSection } from "@/features/marketing/FaqAndCtaSection/FaqAndCtaSection";
import { Header } from "@/features/marketing/Header/Header";
import { Footer } from "@/features/marketing/Footer/Footer";
import type { Locale } from "@/content/types";

vi.mock("@/core/device/useGpuCapability", () => ({
  useGpuCapability: vi.fn(),
}));

const capability = vi.mocked(useGpuCapability);
const locales: Locale[] = ["pt", "en", "es"];
const expectedDefaultSocialImage = {
  url: "/assets/og/default.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "CADIFE Tour — Consultoria e Experiências de Viagem Sob Medida",
};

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

function publicPathToFile(publicPath: string): string {
  return path.join(process.cwd(), "public", publicPath.replace(/^\//, ""));
}

function readJpegSize(publicPath: string): { width: number; height: number } {
  const buffer = readFileSync(publicPathToFile(publicPath));
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    throw new Error(`Not a JPEG file: ${publicPath}`);
  }

  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    if (
      typeof marker === "number" &&
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc
    ) {
      return {
        height: buffer.readUInt16BE(offset + 5),
        width: buffer.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + buffer.readUInt16BE(offset + 2);
  }

  throw new Error(`JPEG dimensions not found: ${publicPath}`);
}

function assertSocialImage(publicPath: string) {
  const file = publicPathToFile(publicPath);
  expect(existsSync(file), file).toBe(true);
  expect(statSync(file).size).toBeGreaterThan(0);
  expect(readJpegSize(publicPath), publicPath).toEqual({ width: 1200, height: 630 });
}

describe("Issue #42 — SEO técnico, metadados e compartilhamento", () => {
  it("home usa metadata base coerente e imagem social dedicada 1200×630", () => {
    expect(rootMetadata.metadataBase?.toString()).toBe(SITE_URL.toString());
    expect(rootMetadata.alternates?.canonical).toBe("/");
    // A home tem URL única: não inventar hreflang para variantes inexistentes.
    expect(rootMetadata.alternates?.languages).toBeUndefined();
    expect(rootMetadata.openGraph?.url).toBe(SITE_ORIGIN);
    expect(rootMetadata.openGraph?.images).toEqual([expectedDefaultSocialImage]);
    expect(rootMetadata.twitter?.images).toEqual([expectedDefaultSocialImage]);

    expect(DEFAULT_SOCIAL_IMAGE).toEqual(expectedDefaultSocialImage);
    expect(rootMetadata.icons).toMatchObject({
      icon: [
        { url: "/favicon.ico", sizes: "32x32" },
        { url: "/assets/brand/cadife-icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/assets/brand/cadife-icon-full.png", sizes: "1206x1236", type: "image/png" },
      ],
      apple: [{ url: "/assets/brand/cadife-icon-192.png", sizes: "192x192", type: "image/png" }],
    });
    assertSocialImage(expectedDefaultSocialImage.url);
    expect(absoluteUrl("/sitemap.xml")).toBe(`${SITE_ORIGIN}/sitemap.xml`);
  });

  it("gera metadados completos e localizados para todas as landings PT/EN/ES", async () => {
    for (const page of destinationPages) {
      for (const locale of locales) {
        const metadata =
          locale === "pt"
            ? await ptMetadata({ params: Promise.resolve({ destination: page.slug }) })
            : await intlMetadata({
                params: Promise.resolve({ locale, destination: page.slug }),
              });

        const copy = getDestinationLanding(page.slug)?.copy[locale];
        const image = {
          url: `/assets/og/${page.scene}.jpg`,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: copy?.meta.title,
        };

        expect(metadata.title, `${page.slug}/${locale}`).toBe(copy?.meta.title);
        expect(metadata.description, `${page.slug}/${locale}`).toBe(copy?.meta.description);
        expect(metadata.alternates?.canonical).toBe(destinationPath(page.slug, locale));
        expect(metadata.alternates?.languages).toEqual(destinationAlternates(page.slug));
        expect(metadata.robots).toEqual({ index: true, follow: true });
        expect(metadata.openGraph?.url).toBe(destinationPath(page.slug, locale));
        expect(metadata.openGraph?.images).toEqual([image]);
        expect(metadata.twitter).toMatchObject({
          card: "summary_large_image",
          title: copy?.meta.title,
          description: copy?.meta.description,
          images: [image],
        });
        assertSocialImage(image.url);
      }
    }
  });

  it("robots e sitemap publicam apenas rotas canônicas e indexáveis", () => {
    const robotRules = robots();
    expect(robotRules.rules).toMatchObject({ userAgent: "*", allow: "/" });
    expect(robotRules.rules).not.toHaveProperty("disallow");
    expect(robotRules.sitemap).toBe(`${SITE_ORIGIN}/sitemap.xml`);

    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(entries).toHaveLength(2 + destinationPages.length * 3);
    expect(urls).toContain(SITE_ORIGIN);
    expect(urls).toContain(`${SITE_ORIGIN}/preferencias-de-cookies`);
    expect(urls.every((url) => url.startsWith(SITE_ORIGIN))).toBe(true);
    expect(entries.every((entry) => entry.lastModified === undefined)).toBe(true);

    for (const noindexPath of ["/home-2", "/demo-escape", "/design-system", "/cursor-reveal-poc"]) {
      expect(
        urls.some((url) => url.includes(noindexPath)),
        noindexPath
      ).toBe(false);
    }
    // A home não tem variantes prefixadas publicadas.
    expect(urls).not.toContain(`${SITE_ORIGIN}/en`);
    expect(urls).not.toContain(`${SITE_ORIGIN}/es`);

    expect(entries.find((entry) => entry.url === SITE_ORIGIN)?.alternates).toBeUndefined();
    for (const page of destinationPages) {
      const expectedAlternates = {
        "pt-BR": `${SITE_ORIGIN}${destinationPath(page.slug, "pt")}`,
        en: `${SITE_ORIGIN}${destinationPath(page.slug, "en")}`,
        es: `${SITE_ORIGIN}${destinationPath(page.slug, "es")}`,
        "x-default": `${SITE_ORIGIN}${destinationPath(page.slug, "pt")}`,
      };
      for (const locale of locales) {
        const entry = entries.find(
          (candidate) => candidate.url === `${SITE_ORIGIN}${destinationPath(page.slug, locale)}`
        );
        expect(entry?.alternates?.languages, `${page.slug}/${locale}`).toEqual(expectedAlternates);
      }
    }
  });

  it("rotas internas/experimentais ficam noindex e fora do canonical da home", () => {
    expect(home2Metadata.robots).toEqual({ index: false, follow: true });
    expect(home2Metadata.alternates?.canonical).toBe("/");
    expect(home2Metadata.description).toBeTruthy();

    expect(designSystemMetadata.robots).toEqual({ index: false, follow: false });
    expect(designSystemMetadata.alternates?.canonical).toBe("/design-system");

    expect(demoEscapeMetadata.robots).toEqual({ index: false, follow: false });
    expect(demoEscapeMetadata.alternates?.canonical).toBe("/demo-escape");

    expect(cursorPocMetadata.robots).toEqual({ index: false, follow: false });
    expect(cursorPocMetadata.alternates?.canonical).toBe("/cursor-reveal-poc");

    for (const [metadata, path] of [
      [designSystemMetadata, "/design-system"],
      [demoEscapeMetadata, "/demo-escape"],
      [cursorPocMetadata, "/cursor-reveal-poc"],
    ] as const) {
      expect(metadata.openGraph?.url, path).toBe(path);
      expect(metadata.openGraph?.images, path).toEqual([expectedDefaultSocialImage]);
      expect(metadata.openGraph?.title, path).toBeTruthy();
      expect(metadata.openGraph?.description, path).toBeTruthy();
      expect(metadata.twitter, path).toMatchObject({
        card: "summary_large_image",
        images: [expectedDefaultSocialImage],
      });
      expect(metadata.twitter?.title, path).toBeTruthy();
      expect(metadata.twitter?.description, path).toBeTruthy();
    }
  });

  it("preferências de cookies mantêm canonical, Open Graph e Twitter completos", () => {
    expect(cookiesMetadata.alternates?.canonical).toBe("/preferencias-de-cookies");
    expect(cookiesMetadata.openGraph?.url).toBe("/preferencias-de-cookies");
    expect(cookiesMetadata.openGraph?.images).toEqual([expectedDefaultSocialImage]);
    expect(cookiesMetadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: [expectedDefaultSocialImage],
    });
    expect(cookiesMetadata.twitter?.title).toBeTruthy();
    expect(cookiesMetadata.twitter?.description).toBeTruthy();
  });

  it("publica JSON-LD global TravelAgency/WebSite apenas com dados oficiais", () => {
    const payload = JSON.parse(JSON.stringify(buildSiteStructuredData())) as {
      "@context": string;
      "@graph": Array<Record<string, unknown>>;
    };
    const agency = payload["@graph"].find((node) => node["@type"] === "TravelAgency");
    const website = payload["@graph"].find((node) => node["@type"] === "WebSite");

    expect(payload["@context"]).toBe("https://schema.org");
    expect(agency).toBeDefined();
    expect(agency?.name).toBe(institutionalInfo.brandName);
    expect(agency?.url).toBe(SITE_ORIGIN);
    expect(agency?.logo).toBe(`${SITE_ORIGIN}/assets/brand/cadife-logo-horizontal.webp`);
    expect(agency?.telephone).toBe(`+${institutionalInfo.whatsapp.raw}`);
    expect(agency?.email).toBe(institutionalInfo.email);
    expect(agency?.taxID).toBe(institutionalInfo.cnpj);
    expect(agency?.sameAs).toEqual(institutionalInfo.socialLinks.map((social) => social.url));
    expect(agency?.address).toMatchObject({
      "@type": "PostalAddress",
      addressLocality: "Joinville",
      addressRegion: "SC",
      postalCode: "89229-050",
      addressCountry: "BR",
    });
    expect(agency).not.toHaveProperty("aggregateRating");
    expect(agency).not.toHaveProperty("review");

    expect(website).toMatchObject({
      "@type": "WebSite",
      url: SITE_ORIGIN,
      name: institutionalInfo.brandName,
      inLanguage: ["pt-BR", "en", "es"],
      publisher: { "@id": expect.stringMatching(/#organization$/) },
    });

    const { container, unmount } = render(<SiteStructuredData />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    expect(script?.textContent).not.toMatch(/<\/script/i);
    const rendered = JSON.parse(script?.textContent ?? "{}") as {
      "@graph": Array<Record<string, unknown>>;
    };
    expect(rendered["@graph"]).toHaveLength(2);
    unmount();
  });

  it("home e landing mantêm um H1, landmarks nomeados e imagens com alt", () => {
    const home = render(
      <LocaleProvider initialLocale="pt">
        <Header />
        <main>
          <HeroSection />
          <DestinationsSection />
          <HowItWorksSection />
          <AboutAndTrustSection />
          <FaqAndCtaSection />
        </main>
        <Footer />
      </LocaleProvider>
    );

    expect(home.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      home.getByRole("region", { name: /roteiros e destinos planejados/i })
    ).toBeInTheDocument();
    expect(
      home.getByRole("region", { name: /como funciona a assessoria cadife tour/i })
    ).toBeInTheDocument();
    expect(
      home.getByRole("region", { name: /dúvidas comuns sobre nossos serviços/i })
    ).toBeInTheDocument();
    expect(home.getAllByAltText("CADIFE Tour").length).toBeGreaterThanOrEqual(2);
    expect(home.getByAltText("Europa Clássica & Cidades Históricas")).toBeInTheDocument();
    expect(home.getByAltText(/Selo oficial Cadastur da CADIFE Tour/)).toBeInTheDocument();
    for (const image of Array.from(home.container.querySelectorAll("img"))) {
      expect(image).toHaveAttribute("alt");
    }
    home.unmount();

    for (const locale of locales) {
      const landing = render(
        <LocaleProvider initialLocale={locale}>
          <DestinationLanding slug="chile" locale={locale} />
        </LocaleProvider>
      );
      const copy = getDestinationLanding("chile")?.copy[locale];
      expect(copy).toBeDefined();
      expect(landing.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      expect(landing.getByRole("heading", { name: copy?.h1 ?? "" })).toBeInTheDocument();
      expect(landing.getByRole("region", { name: copy?.eyebrow ?? "" })).toBeInTheDocument();
      expect(landing.getByAltText(/Cadastur/i)).toBeInTheDocument();
      for (const image of Array.from(landing.container.querySelectorAll("img"))) {
        expect(image).toHaveAttribute("alt");
      }
      landing.unmount();
    }
  });
});
