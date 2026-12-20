import { destinationPages } from "@/content/destinationPages";
import { getPublishedDestinationSlugs } from "@/content/destinations";
import {
  DEFAULT_LOCALE,
  PREFIXED_LOCALES,
  destinationAlternates,
  destinationPath,
} from "@/core/routing/destinations";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://cadifetour.com.br";
  const lastModified = new Date();
  const publishedSlugs = new Set(getPublishedDestinationSlugs());

  /** hreflang exige URL absoluta no sitemap. */
  function absoluteAlternates(slug: string) {
    return Object.fromEntries(
      Object.entries(destinationAlternates(slug)).map(([language, path]) => [
        language,
        new URL(path, baseUrl).href,
      ])
    );
  }

  const destinationEntries: MetadataRoute.Sitemap = destinationPages
    .filter(({ slug }) => publishedSlugs.has(slug))
    .flatMap(({ slug }) =>
      [DEFAULT_LOCALE, ...PREFIXED_LOCALES].map((locale) => ({
        url: new URL(destinationPath(slug, locale), baseUrl).href,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: locale === DEFAULT_LOCALE ? 0.8 : 0.7,
        alternates: { languages: absoluteAlternates(slug) },
      }))
    );

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: new URL("/preferencias-de-cookies", baseUrl).href,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    ...destinationEntries,
  ];
}
