"use client";

import React from "react";
import { Container } from "@/shared/ui/Container/Container";
import { WhatsAppCta } from "@/shared/ui/WhatsAppCta";
import { howItWorksSteps } from "@/content/data";
import { useLocale } from "@/core/i18n/LocaleContext";
import { Reveal } from "@/shared/motion";

export const HowItWorksSection: React.FC = () => {
  const { locale } = useLocale();

  const labels = {
    pt: {
      badge: "Consultoria Sem Fricção",
      title: "Como Funciona a Assessoria CADIFE Tour",
      subtitle:
        "Transformamos o planejamento de uma viagem complexa em uma experiência tranquila, segura e sob medida.",
      ctaButton: "Iniciar Meu Planejamento no WhatsApp",
      ctaAria: "Iniciar Meu Planejamento no WhatsApp (abre em nova aba)",
    },
    en: {
      badge: "Seamless Advisory",
      title: "How CADIFE Tour Advisory Works",
      subtitle:
        "We turn complex trip planning into a smooth, secure, and fully customized experience.",
      ctaButton: "Start My Planning on WhatsApp",
      ctaAria: "Start My Planning on WhatsApp (opens in new tab)",
    },
    es: {
      badge: "Asesoría Sin Complicaciones",
      title: "Cómo Funciona la Asesoría CADIFE Tour",
      subtitle:
        "Convertimos la planificación de viajes complejos en una experiencia segura, tranquila y a medida.",
      ctaButton: "Iniciar Planificación en WhatsApp",
      ctaAria: "Iniciar Planificación en WhatsApp (abre en nueva pestaña)",
    },
  };

  const t = labels[locale] || labels.pt;

  return (
    <section
      id="como-funciona"
      aria-labelledby="how-it-works-title"
      className="scroll-mt-24 border-b border-border bg-surface/30 py-20 lg:py-28"
    >
      <Container>
        <Reveal variant="editorial" className="mx-auto mb-16 max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
            {t.badge}
          </span>
          <h2
            id="how-it-works-title"
            className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            {t.title}
          </h2>
          <p className="mt-4 text-base text-foreground-muted sm:text-lg">{t.subtitle}</p>
        </Reveal>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {howItWorksSteps.map((step, idx) => {
            const title = step.title[locale] || step.title.pt;
            const description = step.description[locale] || step.description.pt;

            return (
              <Reveal key={step.stepNumber} index={idx} className="h-full">
                <div className="relative flex h-full flex-col rounded-xl border border-border bg-surface p-6 shadow-sm transition-all duration-micro ease-standard hover:border-brand-primary/40 motion-reduce:transition-none">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-primary/15 text-base font-bold text-brand-accent-text">
                    {step.stepNumber}
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                    {description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-14 flex justify-center">
          <WhatsAppCta source="how_it_works" size="lg" variant="primary" aria-label={t.ctaAria}>
            {t.ctaButton}
          </WhatsAppCta>
        </div>
      </Container>
    </section>
  );
};
