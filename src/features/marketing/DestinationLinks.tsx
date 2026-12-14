"use client";

import React from "react";
import Link from "next/link";
import { destinationLabel, destinationPages } from "@/content/destinationPages";
import { destinationPath } from "@/core/routing/destinations";
import { useLocale } from "@/core/i18n/LocaleContext";

const navLabels = { pt: "Destinos", en: "Destinations", es: "Destinos" };

export function DestinationLinks() {
  const { locale } = useLocale();

  return (
    <nav aria-label={navLabels[locale]} className="flex flex-wrap justify-center gap-4 px-4 py-6">
      {destinationPages.map(({ slug, scene, name }) => (
        <Link key={slug} href={destinationPath(slug, locale)} className="underline">
          {/* A página do Rio usa a cena "brasil", mas o link leva o nome da cidade. */}
          {slug === "rio-de-janeiro" ? name : destinationLabel(locale, scene, name)}
        </Link>
      ))}
    </nav>
  );
}
