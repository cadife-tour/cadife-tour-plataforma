"use client";

import React from "react";
import { Container } from "@/shared/ui/Container/Container";
import { faqData } from "@/content/data";
import { useLocale } from "@/core/i18n/LocaleContext";
import { trackEvent } from "@/core/analytics";
import { Reveal } from "@/shared/motion";
import { ContactSection } from "@/features/marketing/ContactSection/ContactSection";

export interface FaqAndCtaSectionProps {
  /** Número customizado para teste ou sobrescrita do canal de atendimento */
  phoneNumber?: string | null;
}

export const FaqAndCtaSection: React.FC<FaqAndCtaSectionProps> = ({ phoneNumber }) => {
  const { locale } = useLocale();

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
      <section id="faq" className="scroll-mt-24 border-b border-border py-20 lg:py-28">
        <Container>
          {/* 1. FAQ Accordion / Semântico */}
          <Reveal variant="editorial" className="mx-auto mb-16 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
              {t.badge}
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {t.title}
            </h2>
            <p className="mt-4 text-base text-foreground-muted sm:text-lg">{t.subtitle}</p>
          </Reveal>

          <div className="mx-auto max-w-3xl space-y-4">
            {faqData.map((item, idx) => {
              const question = item.question[locale] || item.question.pt;
              const answer = item.answer[locale] || item.answer.pt;

              return (
                <details
                  key={idx}
                  onToggle={(e) => handleToggleFaq(idx, e)}
                  className="group rounded-xl border border-border bg-surface p-5 transition-colors duration-micro ease-standard open:bg-surface-elevated motion-reduce:transition-none"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between rounded p-1 text-base font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent">
                    <span>{question}</span>
                    <span className="ml-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-brand-accent-text transition-transform duration-micro ease-standard group-open:rotate-180 motion-reduce:transition-none">
                      ▼
                    </span>
                  </summary>
                  <div className="mt-4 border-t border-border/50 pt-3 text-sm leading-relaxed text-foreground-muted">
                    {answer}
                  </div>
                </details>
              );
            })}
          </div>
        </Container>
      </section>
      <ContactSection phoneNumber={phoneNumber} />
    </>
  );
};
