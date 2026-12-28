"use client";

import React from "react";
import { Container } from "@/shared/ui/Container/Container";
import { faqData } from "@/content/data";
import type { Locale } from "@/content/types";
import { useLocale } from "@/core/i18n/LocaleContext";
import { trackEvent } from "@/core/analytics";
import { Reveal } from "@/shared/motion";
import {
  ContactSection,
  type ContactCopyOverride,
  type ContactSectionCtaOverride,
} from "@/features/marketing/ContactSection/ContactSection";

/** Conteúdo sobrescrevível do FAQ (ex.: perguntas específicas da landing de destino). */
export interface FaqSectionContent {
  eyebrow: string;
  title: string;
  subtitle?: string;
  items: ReadonlyArray<{ question: string; answer: string }>;
}

export interface FaqAndCtaSectionProps {
  /** Número customizado para teste ou sobrescrita do canal de atendimento */
  phoneNumber?: string | null;
  /** Idioma explícito da rota; sem ele, segue o seletor global da home. */
  locale?: Locale;
  /** FAQ específico da página; sem ele, usa o FAQ institucional da home. */
  faq?: FaqSectionContent;
  /** Textos e CTA da seção de contato; sem eles, mantém a copy oficial da home. */
  contact?: {
    content?: ContactCopyOverride;
    cta?: ContactSectionCtaOverride;
  };
}

export const FaqAndCtaSection: React.FC<FaqAndCtaSectionProps> = ({
  phoneNumber,
  locale: explicitLocale,
  faq,
  contact,
}) => {
  const { locale: contextLocale } = useLocale();
  const locale = explicitLocale ?? contextLocale;

  const labels = {
    pt: {
      badge: "Perguntas Frequentes",
      title: "Dúvidas comuns sobre nossos serviços",
      subtitle: "Tudo o que você precisa saber antes de iniciar o planejamento da sua viagem.",
    },
    en: {
      badge: "Frequently Asked Questions",
      title: "Common questions about our advisory",
      subtitle: "Everything you need to know before we begin designing your travel itinerary.",
    },
    es: {
      badge: "Preguntas Frecuentes",
      title: "Dudas comunes sobre nuestros servicios",
      subtitle: "Todo lo que necesita saber antes de comenzar la planificación de su viaje.",
    },
  };

  const t = labels[locale] || labels.pt;
  const eyebrow = faq?.eyebrow ?? t.badge;
  const title = faq?.title ?? t.title;
  const subtitle = faq ? faq.subtitle : t.subtitle;
  const items =
    faq?.items ??
    faqData.map((item) => ({
      question: item.question[locale] || item.question.pt,
      answer: item.answer[locale] || item.answer.pt,
    }));

  const handleToggleFaq = (idx: number, e: React.SyntheticEvent<HTMLDetailsElement>) => {
    const isOpen = e.currentTarget.open;
    trackEvent("faq_toggle", {
      question_id: `faq_${idx + 1}`,
      locale,
      state: isOpen ? "opened" : "closed",
    });
  };

  return (
    <>
      <section
        id="faq"
        aria-labelledby="faq-title"
        className="scroll-mt-24 border-b border-border py-20 lg:py-28"
      >
        <Container>
          {/* 1. FAQ Accordion / Semântico */}
          <Reveal variant="editorial" className="mx-auto mb-16 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
              {eyebrow}
            </span>
            <h2
              id="faq-title"
              className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-4 text-base text-foreground-muted sm:text-lg">{subtitle}</p>
            )}
          </Reveal>

          <div className="mx-auto max-w-3xl space-y-4">
            {items.map((item, idx) => {
              return (
                <details
                  key={`${idx}-${item.question}`}
                  onToggle={(e) => handleToggleFaq(idx, e)}
                  className="group rounded-xl border border-border bg-surface p-5 transition-colors duration-micro ease-standard open:bg-surface-elevated motion-reduce:transition-none"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between rounded p-1 text-base font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus">
                    <span>{item.question}</span>
                    <span className="ml-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-brand-accent-text transition-transform duration-micro ease-standard group-open:rotate-180 motion-reduce:transition-none">
                      ▼
                    </span>
                  </summary>
                  <div className="mt-4 border-t border-border/50 pt-3 text-sm leading-relaxed text-foreground-muted">
                    {item.answer}
                  </div>
                </details>
              );
            })}
          </div>
        </Container>
      </section>
      <ContactSection
        phoneNumber={phoneNumber}
        locale={explicitLocale}
        content={contact?.content}
        cta={contact?.cta}
      />
    </>
  );
};
