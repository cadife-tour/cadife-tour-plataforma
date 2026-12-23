import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/core/theme/globals.css";
import { baiJamjuree, roboto } from "@/core/theme/fonts";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { PREFIXED_LOCALES, isPrefixedLocale } from "@/core/routing/destinations";
import { SiteChrome } from "@/app/_components/SiteChrome";
import { rootMetadata } from "@/shared/layout/rootMetadata";
import type { Locale } from "@/content/types";

export const metadata: Metadata = rootMetadata;

/** Só EN e ES são prefixados; PT permanece na raiz. */
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

const htmlLang: Record<Locale, string> = {
  pt: "pt-BR",
  en: "en",
  es: "es",
};

interface IntlLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

/**
 * Root layout dos idiomas prefixados.
 *
 * `lang` e o locale inicial do provider são definidos no servidor, portanto o
 * HTML entregue ao Google e a leitores de tela já está no idioma da rota, sem
 * depender de JavaScript.
 */
export default async function IntlLayout({ children, params }: IntlLayoutProps) {
  const { locale } = await params;
  if (!isPrefixedLocale(locale)) notFound();

  return (
    <html lang={htmlLang[locale]} className={`${roboto.variable} ${baiJamjuree.variable}`}>
      <body className="flex min-h-screen flex-col bg-background text-foreground antialiased selection:bg-brand-primary selection:text-white">
        <LocaleProvider key={locale} initialLocale={locale} syncDocumentLanguage={false}>
          <SiteChrome>{children}</SiteChrome>
        </LocaleProvider>
      </body>
    </html>
  );
}
