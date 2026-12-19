import type { Locale } from "../types";

/**
 * Rótulos de interface compartilhados pelas landings de destino.
 *
 * Ficam fora do conteúdo editorial para que a revisão de copy de cada destino
 * não altere a estrutura da página e vice-versa.
 */
export interface DestinationUiLabels {
  breadcrumbAria: string;
  home: string;
  destinations: string;
  practicalEyebrow: string;
  faqEyebrow: string;
  faqSubtitle: string;
  relatedEyebrow: string;
  relatedTitle: string;
  relatedDescription: string;
  ctaEyebrow: string;
  contactNote: string;
  currentPage: string;
}

export const destinationUiLabels: Record<Locale, DestinationUiLabels> = {
  pt: {
    breadcrumbAria: "Você está aqui",
    home: "Início",
    destinations: "Destinos",
    practicalEyebrow: "Antes de embarcar",
    faqEyebrow: "Dúvidas sobre o destino",
    faqSubtitle: "Respostas diretas para as dúvidas mais comuns sobre este destino.",
    relatedEyebrow: "Continue pelo mundo",
    relatedTitle: "Destinos relacionados",
    relatedDescription:
      "Outros roteiros que combinam com o seu jeito de viajar e podem entrar na mesma conversa.",
    ctaEyebrow: "Atendimento humano",
    contactNote: "Atendimento humano em Joinville para todo o Brasil.",
    currentPage: "Página atual",
  },
  en: {
    breadcrumbAria: "You are here",
    home: "Home",
    destinations: "Destinations",
    practicalEyebrow: "Before you go",
    faqEyebrow: "Destination questions",
    faqSubtitle: "Straight answers to the most common questions about this destination.",
    relatedEyebrow: "Keep exploring",
    relatedTitle: "Related destinations",
    relatedDescription:
      "Other itineraries that match the way you travel and can join the same conversation.",
    ctaEyebrow: "Human support",
    contactNote: "Human support from Joinville, Brazil, for travellers anywhere.",
    currentPage: "Current page",
  },
  es: {
    breadcrumbAria: "Usted está aquí",
    home: "Inicio",
    destinations: "Destinos",
    practicalEyebrow: "Antes de viajar",
    faqEyebrow: "Dudas sobre el destino",
    faqSubtitle: "Respuestas directas a las dudas más frecuentes sobre este destino.",
    relatedEyebrow: "Siga recorriendo el mundo",
    relatedTitle: "Destinos relacionados",
    relatedDescription:
      "Otros itinerarios que combinan con su forma de viajar y pueden entrar en la misma conversación.",
    ctaEyebrow: "Atención humana",
    contactNote: "Atención humana en Joinville para todo Brasil.",
    currentPage: "Página actual",
  },
};
