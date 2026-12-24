import type React from "react";
import { SkipToContent } from "@/shared/ui/SkipToContent/SkipToContent";
import { Header } from "@/features/marketing/Header/Header";
import { Footer } from "@/features/marketing/Footer/Footer";
import { VisualJourney } from "@/features/visual-journey/VisualJourney";
import { ConsentBanner } from "@/features/marketing/CookiesPreferences/ConsentBanner";
import { AnalyticsScript } from "@/core/analytics/AnalyticsScript";
import { SiteStructuredData } from "./SiteStructuredData";

/**
 * Estrutura comum a todos os root layouts: fica dentro do `LocaleProvider` de
 * cada layout e repete o mesmo conteúdo em todos os idiomas publicados.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipToContent />
      <SiteStructuredData />
      <VisualJourney />
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <ConsentBanner />
      <AnalyticsScript />
    </>
  );
}
