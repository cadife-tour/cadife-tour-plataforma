import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { destinationPages } from "@/content/destinationPages";
import type { Locale } from "@/content/types";
import { isPrefixedLocale } from "@/core/routing/destinations";
import { DestinationLanding } from "@/features/destinations/DestinationLanding/DestinationLanding";
import {
  buildDestinationMetadata,
  getDestinationRoute,
  type DestinationRoute,
} from "@/features/destinations/destinationMetadata";

interface PageProps {
  params: Promise<{ locale: string; destination: string }>;
}

export function generateStaticParams() {
  return destinationPages.map(({ slug }) => ({ destination: slug }));
}

function resolveDestination(
  destination: string,
  rawLocale: string
): DestinationRoute & { locale: Locale } {
  if (!isPrefixedLocale(rawLocale)) notFound();

  const route = getDestinationRoute(destination, rawLocale);
  if (!route) notFound();

  return { ...route, locale: rawLocale };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { destination, locale: rawLocale } = await params;
  const { locale, page, copy } = resolveDestination(destination, rawLocale);
  return buildDestinationMetadata(page.slug, locale, { page, copy });
}

export default async function DestinationPage({ params }: PageProps) {
  const { destination, locale: rawLocale } = await params;
  const { page, locale } = resolveDestination(destination, rawLocale);

  return <DestinationLanding slug={page.slug} locale={locale} />;
}
