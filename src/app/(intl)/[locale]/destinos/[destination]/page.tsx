import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { destinationPages } from "@/content/destinationPages";
import { getDestinationCopy } from "@/content/destinations";
import {
  destinationAlternates,
  destinationPath,
  isPrefixedLocale,
} from "@/core/routing/destinations";
import type { Locale } from "@/content/types";
import { DestinationLanding } from "@/features/destinations/DestinationLanding/DestinationLanding";
import { destinationStillImage } from "@/features/destinations/DestinationLanding/destinationMedia";

interface PageProps {
  params: Promise<{ locale: string; destination: string }>;
}

export function generateStaticParams() {
  return destinationPages.map(({ slug }) => ({ destination: slug }));
}

const openGraphLocale: Record<Locale, string> = {
  pt: "pt_BR",
  en: "en_US",
  es: "es_ES",
};

function resolveDestination(destination: string, locale: string) {
  if (!isPrefixedLocale(locale)) notFound();

  const page = destinationPages.find((candidate) => candidate.slug === destination);
  const copy = getDestinationCopy(destination, locale);
  if (!page || !copy) notFound();

  return { page, copy, locale };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { destination, locale: rawLocale } = await params;
  const { page, copy, locale } = resolveDestination(destination, rawLocale);
  const url = destinationPath(destination, locale);
  const image = destinationStillImage(page.scene);

  return {
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: {
      canonical: url,
      languages: destinationAlternates(destination),
    },
    openGraph: {
      title: copy.meta.title,
      description: copy.meta.description,
      url,
      siteName: "CADIFE Tour",
      locale: openGraphLocale[locale],
      type: "website",
      images: [{ url: image, alt: copy.meta.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.meta.title,
      description: copy.meta.description,
      images: [image],
    },
  };
}

export default async function DestinationPage({ params }: PageProps) {
  const { destination, locale: rawLocale } = await params;
  const { page, locale } = resolveDestination(destination, rawLocale);

  return <DestinationLanding slug={page.slug} locale={locale} />;
}
