"use client";

import React from "react";
import type { Locale } from "@/content/types";
import { Container } from "@/shared/ui/Container/Container";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { useLocale } from "@/core/i18n/LocaleContext";
import { Reveal } from "@/shared/motion";
import { DifferentialCards } from "./DifferentialCards";
import { InstitutionalIdentity } from "./InstitutionalIdentity";
import { InstitutionalValues } from "./InstitutionalValues";
import { WorkingModel } from "./WorkingModel";
import { CadasturOfficialCard } from "./CadasturOfficialCard";
import { ReviewsActions } from "@/features/reviews/ReviewsActions";
import { ReviewsContent } from "@/features/reviews/ReviewsContent";
import { reviewsLabels } from "@/features/reviews/labels";

interface AboutAndTrustSectionProps {
  /** Conteúdo das avaliações resolvido no servidor; sem ele, exibe o fallback. */
  reviews?: React.ReactNode;
  /** Idioma explícito da rota (landings); na home, segue o seletor global. */
  locale?: Locale;
}

export const AboutAndTrustSection: React.FC<AboutAndTrustSectionProps> = ({
  reviews,
  locale: explicitLocale,
}) => {
  const { locale: contextLocale } = useLocale();
  const locale = explicitLocale ?? contextLocale;
  const institutional = aboutInstitutionalCopy[locale];

  return (
    <section
      id="agencia"
      aria-labelledby="about-institutional-heading"
      className="scroll-mt-24 border-b border-border py-20 lg:py-28"
    >
      <Container>
        <InstitutionalIdentity locale={locale} />

        <InstitutionalValues locale={locale} />

        <section
          aria-labelledby="about-differentials-heading"
          className="mt-20 border-t border-border/60 pt-12"
        >
          <Reveal variant="editorial" className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
              {institutional.differentialsEyebrow}
            </p>
            <h2
              id="about-differentials-heading"
              className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              {institutional.differentialsTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground-muted sm:text-base">
              {institutional.differentialsIntro}
            </p>
          </Reveal>
          <div className="mt-8">
            <DifferentialCards locale={locale} />
          </div>
        </section>

        <WorkingModel locale={locale} />

        {/* Prova Social & Avaliações */}
        <section
          id="depoimentos"
          aria-labelledby="reviews-heading"
          className="mt-20 scroll-mt-24 border-t border-border/60 pt-16"
        >
          <div className="mb-10 max-w-3xl">
            <h2
              id="reviews-heading"
              className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              {reviewsLabels[locale].title}
            </h2>
            <p className="mt-2 text-sm text-foreground-muted sm:text-base">
              {reviewsLabels[locale].description}
            </p>
          </div>

          {reviews ?? <ReviewsContent data={{ status: "unavailable" }} locale={explicitLocale} />}
          <ReviewsActions locale={locale} />

          {/* Registro Oficial & Conformidade CADASTUR */}
          <CadasturOfficialCard locale={locale} />
        </section>
      </Container>
    </section>
  );
};
