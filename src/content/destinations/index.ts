import type { Locale } from "../types";
import { destinationPages } from "../destinationPages";
import type { DestinationLandingContent } from "./types";
import { argentina } from "./argentina";
import { chile } from "./chile";
import { cruzeiros } from "./cruzeiros";
import { espanha } from "./espanha";
import { franca } from "./franca";
import { italia } from "./italia";
import { peru } from "./peru";
import { portugal } from "./portugal";
import { resorts } from "./resorts";
import { rioDeJaneiro } from "./rio-de-janeiro";

/**
 * Conteúdo editorial das landings de destino, indexado pelo slug publicado.
 *
 * Um destino só existe aqui depois de ter conteúdo exclusivo nos três idiomas.
 * Se faltar, `generateStaticParams` continua listando a rota, mas a página não é
 * gerada — o teste `destination-landings` falha antes de qualquer publicação.
 */
export const destinationLandings: readonly DestinationLandingContent[] = [
  chile,
  argentina,
  peru,
  cruzeiros,
  portugal,
  espanha,
  franca,
  italia,
  rioDeJaneiro,
  resorts,
];

const bySlug = new Map(destinationLandings.map((landing) => [landing.slug, landing]));

export function getDestinationLanding(slug: string): DestinationLandingContent | undefined {
  return bySlug.get(slug);
}

/** Copy no idioma pedido; sem variante, a página não deve ser publicada. */
export function getDestinationCopy(slug: string, locale: Locale) {
  return getDestinationLanding(slug)?.copy[locale];
}

/** Slugs relacionados que realmente possuem landing publicada. */
export function getRelatedDestinations(slug: string) {
  const landing = getDestinationLanding(slug);
  if (!landing) return [];

  return landing.related
    .map((relatedSlug) => destinationPages.find((page) => page.slug === relatedSlug))
    .filter((page): page is (typeof destinationPages)[number] => Boolean(page));
}

/** Rota de cada destino publicado, na ordem do registro de páginas. */
export function getPublishedDestinationSlugs(): string[] {
  return destinationPages
    .map((page) => page.slug)
    .filter((slug) => getDestinationLanding(slug) !== undefined);
}
