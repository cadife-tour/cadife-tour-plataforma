import type { Locale } from "./types";

/** Nome exibido de cada cena de destino, por idioma. */
export const destinationLabels: Record<Locale, Record<string, string>> = {
  pt: {
    chile: "Chile",
    argentina: "Argentina",
    peru: "Peru",
    cruzeiros: "Cruzeiros",
    portugal: "Portugal",
    espanha: "Espanha",
    franca: "França",
    italia: "Itália",
    brasil: "Brasil",
    resorts: "Resorts",
  },
  en: {
    chile: "Chile",
    argentina: "Argentina",
    peru: "Peru",
    cruzeiros: "Cruises",
    portugal: "Portugal",
    espanha: "Spain",
    franca: "France",
    italia: "Italy",
    brasil: "Brazil",
    resorts: "Resorts",
  },
  es: {
    chile: "Chile",
    argentina: "Argentina",
    peru: "Perú",
    cruzeiros: "Cruceros",
    portugal: "Portugal",
    espanha: "España",
    franca: "Francia",
    italia: "Italia",
    brasil: "Brasil",
    resorts: "Resorts",
  },
};

export const destinationPages = [
  {
    slug: "chile",
    scene: "chile",
    name: "Chile",
  },
  {
    slug: "argentina",
    scene: "argentina",
    name: "Argentina",
  },
  {
    slug: "peru",
    scene: "peru",
    name: "Peru",
  },
  {
    slug: "cruzeiros",
    scene: "cruzeiros",
    name: "Cruzeiros",
  },
  {
    slug: "portugal",
    scene: "portugal",
    name: "Portugal",
  },
  {
    slug: "espanha",
    scene: "espanha",
    name: "Espanha",
  },
  {
    slug: "franca",
    scene: "franca",
    name: "França",
  },
  {
    slug: "italia",
    scene: "italia",
    name: "Itália",
  },
  {
    slug: "rio-de-janeiro",
    scene: "brasil",
    name: "Rio de Janeiro",
  },
  {
    slug: "resorts",
    scene: "resorts",
    name: "Resorts",
  },
];

/** Rótulo do destino: idioma atual → português → nome canônico. Vazio/ausente aciona o próximo. */
export function destinationLabel(
  locale: Locale,
  scene: string,
  name: string,
  labels: Record<Locale, Record<string, string | undefined>> = destinationLabels
): string {
  return [labels[locale]?.[scene], labels.pt?.[scene]].find((v) => v?.trim()) ?? name;
}
