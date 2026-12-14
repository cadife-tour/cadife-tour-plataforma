import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { destinationPages } from "@/content/destinationPages";
import { getDestinationCopy } from "@/content/destinations";
import { destinationAlternates, destinationPath } from "@/core/routing/destinations";
import { DestinationLanding } from "@/features/destinations/DestinationLanding/DestinationLanding";
import { destinationStillImage } from "@/features/destinations/DestinationLanding/destinationMedia";

interface PageProps {
  params: Promise<{ destination: string }>;
}

export function generateStaticParams() {
  return destinationPages.map(({ slug }) => ({ destination: slug }));
}

function resolveDestination(slug: string) {
  const page = destinationPages.find((candidate) => candidate.slug === slug);
  const copy = getDestinationCopy(slug, "pt");
  if (!page || !copy) notFound();
  return { page, copy };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { destination } = await params;
  const { page, copy } = resolveDestination(destination);
  const url = destinationPath(destination, "pt");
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
      locale: "pt_BR",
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
  const { destination } = await params;
  const { page } = resolveDestination(destination);

  return <DestinationLanding slug={page.slug} locale="pt" />;
}
