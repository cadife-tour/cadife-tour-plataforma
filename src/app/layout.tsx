import type { Metadata } from "next";
import "@/core/theme/globals.css";
import { baiJamjuree, roboto } from "@/core/theme/fonts";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { SkipToContent } from "@/shared/ui/SkipToContent/SkipToContent";
import { Header } from "@/features/marketing/Header/Header";
import { Footer } from "@/features/marketing/Footer/Footer";
import { VisualJourney } from "@/features/visual-journey/VisualJourney";

export const metadata: Metadata = {
  title: "CADIFE Tour — Consultoria e Experiências de Viagem Sob Medida",
  description:
    "Consultoria especializada em viagens internacionais, nacionais, ecoturismo e cruzeiros. Atendimento humano, seguro e personalizado com suporte do embarque ao retorno.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://cadifetour.com.br"),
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${roboto.variable} ${baiJamjuree.variable}`}>
      <body className="flex min-h-screen flex-col bg-background text-foreground antialiased selection:bg-brand-primary selection:text-white">
        <LocaleProvider>
          <SkipToContent />
          <VisualJourney />
          <Header />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
