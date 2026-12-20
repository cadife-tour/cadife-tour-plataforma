import type { Metadata } from "next";

export const SITE_URL = new URL(process.env.NEXT_PUBLIC_APP_URL || "https://cadifetour.com.br");

/**
 * Metadata base compartilhada pelos dois root layouts (PT na raiz e idiomas
 * prefixados). Metadados de página sobrescrevem título e canonical.
 */
export const rootMetadata: Metadata = {
  title: "CADIFE Tour — Consultoria e Experiências de Viagem Sob Medida",
  description:
    "Consultoria especializada em viagens internacionais, nacionais, ecoturismo e cruzeiros. Atendimento humano, seguro e personalizado com suporte do embarque ao retorno.",
  metadataBase: SITE_URL,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "CADIFE Tour — Consultoria de Viagens Sob Medida",
    description:
      "Planejamento completo, roteiros personalizados e suporte humanizado do embarque ao retorno.",
    url: "https://cadifetour.com.br",
    siteName: "CADIFE Tour",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "/assets/brand/logo.webp",
        width: 768,
        height: 264,
        alt: "CADIFE Tour — Consultoria e Experiências de Viagem Sob Medida",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CADIFE Tour — Consultoria de Viagens Sob Medida",
    description:
      "Planejamento completo, roteiros personalizados e suporte humanizado do embarque ao retorno.",
    images: ["/assets/brand/logo.webp"],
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
