import type { Metadata } from "next";
import type { Locale } from "@/content/types";
import type { DestinationCopy } from "@/content/destinations/types";
import { destinationPages } from "@/content/destinationPages";
import { getDestinationCopy } from "@/content/destinations";
import { destinationAlternates, destinationPath } from "@/core/routing/destinations";
import {
  DESTINATION_SOCIAL_IMAGE_HEIGHT,
  DESTINATION_SOCIAL_IMAGE_WIDTH,
  destinationStillImage,
} from "./DestinationLanding/destinationMedia";

export type DestinationPageEntry = (typeof destinationPages)[number];

export interface DestinationRoute {
  page: DestinationPageEntry;
  copy: DestinationCopy;
}

const openGraphLocale: Record<Locale, string> = {
  pt: "pt_BR",
  en: "en_US",
  es: "es_ES",
};

/** Resolve o registro e a copy da landing no idioma pedido, ou null quando não publicada. */
export function getDestinationRoute(slug: string, locale: Locale): DestinationRoute | null {
  const page = destinationPages.find((candidate) => candidate.slug === slug);
  const copy = getDestinationCopy(slug, locale);
  return page && copy ? { page, copy } : null;
}

/** Metadata SEO compartilhada pelas rotas PT e EN/ES (canonical, hreflang, OG e Twitter). */
export function buildDestinationMetadata(
  slug: string,
  locale: Locale,
  { page, copy }: DestinationRoute
): Metadata {
  const url = destinationPath(slug, locale);
  const image = destinationStillImage(page.scene);
  const socialImage = {
    url: image,
    width: DESTINATION_SOCIAL_IMAGE_WIDTH,
    height: DESTINATION_SOCIAL_IMAGE_HEIGHT,
    type: "image/jpeg",
    alt: copy.meta.title,
  };

  return {
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: {
      canonical: url,
      languages: destinationAlternates(slug),
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: copy.meta.title,
      description: copy.meta.description,
      url,
      siteName: "CADIFE Tour",
      locale: openGraphLocale[locale],
      type: "website",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.meta.title,
      description: copy.meta.description,
      images: [socialImage],
    },
  };
}
