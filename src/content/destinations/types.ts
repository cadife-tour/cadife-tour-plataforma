import type { Locale } from "../types";

/** Bloco de experiência ou destaque editorial da landing. */
export interface DestinationHighlight {
  title: string;
  description: string;
}

/** Pergunta frequente específica do destino. */
export interface DestinationFaqItem {
  question: string;
  answer: string;
}

/** Informação prática (melhor época, perfil de viagem). */
export interface DestinationInsight {
  title: string;
  description: string;
}

/**
 * Copy indexável de uma landing de destino.
 *
 * Todo texto abaixo é renderizado no HTML do servidor: a Hero em canvas/vídeo
 * não carrega nenhum conteúdo essencial para busca ou leitor de tela.
 */
export interface DestinationCopy {
  meta: {
    title: string;
    description: string;
  };
  eyebrow: string;
  h1: string;
  /** Parágrafos exclusivos do destino; o primeiro abre a proposta principal. */
  intro: string[];
  experiences: {
    title: string;
    items: DestinationHighlight[];
  };
  practical: {
    bestTime: DestinationInsight;
    travelProfile: DestinationInsight;
  };
  faq: {
    title: string;
    items: DestinationFaqItem[];
  };
  cta: {
    title: string;
    description: string;
    label: string;
  };
}

/**
 * Conteúdo completo de um destino publicado em `/destinos/<slug>`.
 *
 * `slug` e `scene` repetem o registro de `destinationPages` para que o conteúdo
 * possa ser validado isoladamente pelos testes de SEO.
 */
export interface DestinationLandingContent {
  slug: string;
  scene: string;
  /** Slugs relacionados exibidos na malha de links internos. */
  related: string[];
  copy: Record<Locale, DestinationCopy>;
}
