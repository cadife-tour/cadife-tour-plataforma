import type { Metadata } from "next";
import { CookiesPreferencesView } from "@/features/marketing/CookiesPreferences/CookiesPreferencesView";
import { DEFAULT_SOCIAL_IMAGE, SITE_NAME } from "@/shared/layout/rootMetadata";

const title = "Preferências de Cookies e Política de Cookies | CADIFE Tour";
const description =
  "Consulte a Política de Cookies e acesse as informações sobre preferências de privacidade e categorias de cookies da CADIFE Tour.";
const socialDescription =
  "Transparência sobre o uso de cookies, armazenamento local e preferências de privacidade no site da CADIFE Tour.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/preferencias-de-cookies",
  },
  openGraph: {
    title: "Preferências de Cookies — CADIFE Tour",
    description: socialDescription,
    url: "/preferencias-de-cookies",
    siteName: SITE_NAME,
    locale: "pt_BR",
    type: "website",
    images: [DEFAULT_SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Preferências de Cookies — CADIFE Tour",
    description: socialDescription,
    images: [DEFAULT_SOCIAL_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CookiesPreferencesPage() {
  return <CookiesPreferencesView />;
}
