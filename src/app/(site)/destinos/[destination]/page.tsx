import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { destinationPages } from "@/content/destinationPages";
import { DestinationLanding } from "@/features/destinations/DestinationLanding/DestinationLanding";
import {
  buildDestinationMetadata,
  getDestinationRoute,
} from "@/features/destinations/destinationMetadata";

interface PageProps {
  params: Promise<{ destination: string }>;
}

export function generateStaticParams() {
  return destinationPages.map(({ slug }) => ({ destination: slug }));
}

function resolveDestination(slug: string) {
  const route = getDestinationRoute(slug, "pt");
  if (!route) notFound();
  return route;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { destination } = await params;
  return buildDestinationMetadata(destination, "pt", resolveDestination(destination));
}

export default async function DestinationPage({ params }: PageProps) {
  const { destination } = await params;
  const { page } = resolveDestination(destination);

  return <DestinationLanding slug={page.slug} locale="pt" />;
}
