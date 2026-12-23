import type { Metadata } from "next";
import "@/core/theme/globals.css";
import { baiJamjuree, roboto } from "@/core/theme/fonts";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { SiteChrome } from "@/app/_components/SiteChrome";
import { rootMetadata } from "@/shared/layout/rootMetadata";

export const metadata: Metadata = rootMetadata;

/**
 * Root layout do português, idioma padrão publicado na raiz do domínio.
 *
 * As landings de destino em EN/ES vivem em `(intl)/[locale]` e têm layout
 * próprio para declarar `lang` correto antes da hidratação.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${roboto.variable} ${baiJamjuree.variable}`}>
      <body className="flex min-h-screen flex-col bg-background text-foreground antialiased selection:bg-brand-primary selection:text-white">
        <LocaleProvider>
          <SiteChrome>{children}</SiteChrome>
        </LocaleProvider>
      </body>
    </html>
  );
}
