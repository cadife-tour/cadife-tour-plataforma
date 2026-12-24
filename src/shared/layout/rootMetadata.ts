import type { Metadata } from "next";

const DEFAULT_SITE_URL = "https://cadifetour.com.br";

/** Origem absoluta do site; sobrescrita por `NEXT_PUBLIC_APP_URL` em preview/staging. */
export const SITE_URL = new URL(process.env.NEXT_PUBLIC_APP_URL || DEFAULT_SITE_URL);
export const SITE_ORIGIN = SITE_URL.origin;
export const SITE_NAME = "CADIFE Tour";

/** Resolve um caminho para URL absoluta, sem depender de barra final na variável de ambiente. */
export function absoluteUrl(path = "/"): string {
  return new URL(path, SITE_URL).href;
}

/**
 * Cartão social padrão (home, páginas institucionais e fallback).
 *
 * 1200×630 atende ao recorte 1.91:1 de Open Graph/Twitter `summary_large_image`;
 * o logo horizontal continua reservado à marca, favicons e dados estruturados.
 */
export const DEFAULT_SOCIAL_IMAGE = {
  url: "/assets/og/default.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "CADIFE Tour — Consultoria e Experiências de Viagem Sob Medida",
};

export const SITE_DESCRIPTION =
  "Consultoria especializada em viagens internacionais, nacionais, ecoturismo e cruzeiros. Atendimento humano, seguro e personalizado com suporte do embarque ao retorno.";

/**
 * Metadata base compartilhada pelos dois root layouts (PT na raiz e idiomas
 * prefixados). Metadados de página sobrescrevem título e canonical.
 */
export const rootMetadata: Metadata = {
  title: "CADIFE Tour — Consultoria e Experiências de Viagem Sob Medida",
  description: SITE_DESCRIPTION,
  metadataBase: SITE_URL,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "CADIFE Tour — Consultoria de Viagens Sob Medida",
    description:
      "Planejamento completo, roteiros personalizados e suporte humanizado do embarque ao retorno.",
    url: SITE_ORIGIN,
    siteName: SITE_NAME,
    locale: "pt_BR",
    type: "website",
    images: [DEFAULT_SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "CADIFE Tour — Consultoria de Viagens Sob Medida",
    description:
      "Planejamento completo, roteiros personalizados e suporte humanizado do embarque ao retorno.",
    images: [DEFAULT_SOCIAL_IMAGE],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/assets/brand/cadife-icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/assets/brand/cadife-icon-full.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/assets/brand/cadife-icon-192.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
  },
};
