import { notFound } from "next/navigation";
import type { Locale } from "@/content/types";
import { destinationPages, destinationLabel } from "@/content/destinationPages";
import { getDestinationLanding, getRelatedDestinations } from "@/content/destinations";
import { destinationUiLabels } from "@/content/destinations/labels";
import { TravelExperience } from "@/features/travel-experience/TravelExperience";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";
import { FaqAndCtaSection } from "@/features/marketing/FaqAndCtaSection/FaqAndCtaSection";
import { GoogleReviewsSlot } from "@/features/reviews/GoogleReviewsSlot";
import { DestinationBreadcrumb } from "./DestinationBreadcrumb";
import {
  DestinationExperiencesSection,
  DestinationIntroSection,
  DestinationPracticalSection,
  RelatedDestinationsSection,
} from "./DestinationSections";

interface DestinationLandingProps {
  slug: string;
  locale: Locale;
}

/**
 * Template único das landings de destino (issue #48 / #50).
 *
 * A Hero e os módulos institucionais (Sobre Nós/confiança, FAQ e Contato) são
 * exatamente os mesmos componentes da home, somente com o conteúdo e o CTA do
 * destino injetados via props. O conteúdo exclusivo do destino (introdução,
 * experiências, práticas e destinos relacionados) usa os blocos próprios em
 * `DestinationSections.tsx`, sempre em HTML de servidor.
 */
export function DestinationLanding({ slug, locale }: DestinationLandingProps) {
  const page = destinationPages.find((candidate) => candidate.slug === slug);
  const landing = getDestinationLanding(slug);
  const copy = landing?.copy[locale];

  if (!page || !landing || !copy) notFound();

  const labels = destinationUiLabels[locale];
  const name =
    slug === "rio-de-janeiro" ? page.name : destinationLabel(locale, page.scene, page.name);
  const related = getRelatedDestinations(slug);

  const heroIntroTitle: Record<Locale, string> = {
    pt: landing.copy.pt.h1,
    en: landing.copy.en.h1,
    es: landing.copy.es.h1,
  };

  return (
    <>
      <TravelExperience mode="single" targetDestination={page.scene} introTitle={heroIntroTitle} />

      <DestinationBreadcrumb slug={slug} locale={locale} name={name} />

      <DestinationIntroSection copy={copy} />

      <DestinationExperiencesSection copy={copy} />

      <DestinationPracticalSection copy={copy} labels={labels} />

      <AboutAndTrustSection locale={locale} reviews={<GoogleReviewsSlot locale={locale} />} />

      <FaqAndCtaSection
        locale={locale}
        faq={{
          eyebrow: labels.faqEyebrow,
          title: copy.faq.title,
          subtitle: labels.faqSubtitle,
          items: copy.faq.items,
        }}
        contact={{
          content: {
            eyebrow: labels.ctaEyebrow,
            title: copy.cta.title,
            subtitle: copy.cta.description,
            subtitleFallback: copy.cta.description,
            humanMessage: labels.contactNote,
            cta: copy.cta.label,
          },
          cta: {
            source: "destination_landing",
            destination: slug,
            destinationTitle: name,
            context: "destination",
          },
        }}
      />

      <RelatedDestinationsSection locale={locale} labels={labels} destinations={related} />
    </>
  );
}
