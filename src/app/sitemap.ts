import { destinationPages } from "@/content/destinationPages";
import { getPublishedDestinationSlugs } from "@/content/destinations";
import {
  DEFAULT_LOCALE,
  PREFIXED_LOCALES,
  destinationAlternates,
  destinationPath,
} from "@/core/routing/destinations";
import { SITE_ORIGIN, absoluteUrl } from "@/shared/layout/rootMetadata";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_ORIGIN;
  const publishedSlugs = new Set(getPublishedDestinationSlugs());

  /** hreflang exige URL absoluta no sitemap. */
  function absoluteAlternates(slug: string) {
    return Object.fromEntries(
      Object.entries(destinationAlternates(slug)).map(([language, path]) => [
        language,
        absoluteUrl(path),
      ])
    );
  }

  /**
   * Sem `lastModified`: o conteúdo ainda não possui data de atualização
   * confiável por página, e a data do build sinalizaria mudança inexistente.
   * Somente URLs canônicas e indexáveis entram aqui; páginas com noindex
   * (`/home-2`, demos e POCs) ficam de fora.
   */
  const destinationEntries: MetadataRoute.Sitemap = destinationPages
    .filter(({ slug }) => publishedSlugs.has(slug))
    .flatMap(({ slug }) =>
      [DEFAULT_LOCALE, ...PREFIXED_LOCALES].map((locale) => ({
        url: absoluteUrl(destinationPath(slug, locale)),
        changeFrequency: "monthly" as const,
        priority: locale === DEFAULT_LOCALE ? 0.8 : 0.7,
        alternates: { languages: absoluteAlternates(slug) },
      }))
    );

  return [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: absoluteUrl("/preferencias-de-cookies"),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    ...destinationEntries,
  ];
}
