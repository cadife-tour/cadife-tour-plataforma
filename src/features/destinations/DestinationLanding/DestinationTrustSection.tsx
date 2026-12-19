import type { Locale } from "@/content/types";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { Container } from "@/shared/ui/Container/Container";
import { Reveal } from "@/shared/motion";
import { InstitutionalPresentation } from "@/features/marketing/AboutAndTrustSection/InstitutionalPresentation";
import { DifferentialCards } from "@/features/marketing/AboutAndTrustSection/DifferentialCards";
import { CadasturOfficialCard } from "@/features/marketing/AboutAndTrustSection/CadasturOfficialCard";
import { GoogleReviewsSlot } from "@/features/reviews/GoogleReviewsSlot";
import { ReviewsActions } from "@/features/reviews/ReviewsActions";
import { reviewsLabels } from "@/features/reviews/labels";

export interface DestinationTrustSectionProps {
  locale: Locale;
}

/**
 * Bloco compacto de confiança comercial das landings de destino.
 *
 * Reutiliza os componentes da home (apresentação institucional, diferenciais,
 * avaliações + CTAs e card CADIFE Tour Oficial/Cadastur) sem replicar história,
 * valores, modelo de trabalho, FAQ ou CTA da homepage. O idioma vem da rota em
 * todos os blocos, inclusive no HTML do servidor.
 */
export function DestinationTrustSection({ locale }: DestinationTrustSectionProps) {
  const institutional = aboutInstitutionalCopy[locale];
  const reviews = reviewsLabels[locale];

  return (
    <section
      id="agencia"
      aria-labelledby="destination-institutional-heading"
      className="scroll-mt-24 border-b border-border py-16 lg:py-20"
    >
      <Container>
        <InstitutionalPresentation locale={locale} headingId="destination-institutional-heading" />

        <section
          aria-labelledby="destination-differentials-heading"
          className="mt-14 border-t border-border/60 pt-12"
        >
          <Reveal variant="editorial" className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
              {institutional.differentialsEyebrow}
            </p>
            <h2
              id="destination-differentials-heading"
              className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              {institutional.differentialsTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground-muted sm:text-base">
              {institutional.differentialsIntro}
            </p>
          </Reveal>
          <div className="mt-8">
            <DifferentialCards locale={locale} compact />
          </div>
        </section>

        <section
          id="depoimentos"
          aria-labelledby="destination-reviews-heading"
          className="mt-14 scroll-mt-24 border-t border-border/60 pt-12"
        >
          <div className="mb-8 max-w-3xl">
            <h2
              id="destination-reviews-heading"
              className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              {reviews.title}
            </h2>
            <p className="mt-2 text-sm text-foreground-muted sm:text-base">{reviews.description}</p>
          </div>

          <GoogleReviewsSlot locale={locale} />
          <ReviewsActions locale={locale} />

          <CadasturOfficialCard locale={locale} />
        </section>
      </Container>
    </section>
  );
}
