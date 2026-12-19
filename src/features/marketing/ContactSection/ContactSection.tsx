"use client";

import React from "react";
import Image from "next/image";
import { Container } from "@/shared/ui/Container/Container";
import { WhatsAppCta, type WhatsAppCtaProps } from "@/shared/ui/WhatsAppCta";
import { contactInfo, institutionalInfo } from "@/content/data";
import type { Locale } from "@/content/types";
import { useLocale } from "@/core/i18n/LocaleContext";
import { isWhatsAppConfigured } from "@/shared/utils/whatsapp";
import { Reveal } from "@/shared/motion";
import { SocialIcon } from "@/shared/ui/SocialIcon";
import { contactCopy, type ContactCopy } from "./content";

/**
 * Background: still oficial já usado pela Hero (public/assets/hero/andes-still.webp), reutilizado
 * sem novo asset. Decorativo (alt=""); se falhar, o fundo `bg-brand-dark` + gradiente mantém contraste.
 * Pendência: trocar por fotografia dedicada validada pela agência (basta alterar CONTACT_BACKGROUND_SRC).
 */
export const CONTACT_BACKGROUND_SRC = "/assets/hero/andes-still.webp";

/** Textos sobrescrevíveis sem alterar a estrutura nem os canais oficiais da seção. */
export type ContactCopyOverride = Partial<
  Pick<
    ContactCopy,
    | "eyebrow"
    | "title"
    | "subtitle"
    | "subtitleFallback"
    | "cta"
    | "ctaAria"
    | "humanMessage"
    | "channelsTitle"
    | "emailLabel"
    | "emailCta"
    | "emailSubject"
    | "socialTitle"
  >
>;

/** Contexto opcional do CTA principal (ex.: landing de destino com mensagem contextual). */
export interface ContactSectionCtaOverride {
  source?: string;
  destination?: string;
  destinationTitle?: string;
  context?: WhatsAppCtaProps["context"];
  /** Quando omitido com override ativo, compõe o nome acessível a partir do texto visível do CTA. */
  ariaLabel?: string;
}

/**
 * Complemento localizado do nome acessível do CTA contextual.
 *
 * Sempre parte do texto visível (`t.cta`) para cumprir WCAG 2.5.3 (Label in
 * Name): quem aciona o controle por voz fala exatamente o rótulo exibido.
 */
const ctaAriaSuffix: Record<Locale, (label: string) => string> = {
  pt: (label) => `${label} no WhatsApp (abre em nova aba)`,
  en: (label) => `${label} on WhatsApp (opens in new tab)`,
  es: (label) => `${label} por WhatsApp (abre en nueva pestaña)`,
};

export interface ContactSectionProps {
  /** Número customizado para teste ou sobrescrita do canal de atendimento */
  phoneNumber?: string | null;
  /** Idioma explícito da rota; sem ele, segue o seletor global. */
  locale?: Locale;
  /** Textos específicos da página (ex.: CTA do destino); o restante segue a copy oficial. */
  content?: ContactCopyOverride;
  /** CTA contextual; por padrão mantém `source="faq_banner"` da home. */
  cta?: ContactSectionCtaOverride;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  phoneNumber,
  locale: explicitLocale,
  content,
  cta,
}) => {
  const { locale: contextLocale } = useLocale();
  const locale = explicitLocale ?? contextLocale;
  const t = { ...(contactCopy[locale] || contactCopy.pt), ...content };
  const isAvailable = isWhatsAppConfigured(phoneNumber);
  const email = contactInfo.email;
  const ctaAria = cta ? (cta.ariaLabel ?? ctaAriaSuffix[locale](t.cta)) : t.ctaAria;
  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <section
      id="contato"
      aria-labelledby="contato-title"
      className="relative isolate scroll-mt-24 overflow-hidden bg-brand-dark py-20 text-white sm:py-28 lg:py-36"
    >
      <Image
        src={CONTACT_BACKGROUND_SRC}
        alt=""
        fill
        sizes="100vw"
        loading="lazy"
        className="-z-20 object-cover object-center"
      />
      {/* Proteção de contraste: escurece o horizonte e reforça a base onde ficam os canais */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-dark via-brand-dark/80 to-brand-dark/60"
      />

      <Container size="md">
        <Reveal variant="editorial" className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80 sm:text-sm">
            {t.eyebrow}
          </p>
          <h2
            id="contato-title"
            className="mt-4 text-balance text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
          >
            {t.title}
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base text-white/85 sm:text-lg">
            {isAvailable ? t.subtitle : t.subtitleFallback}
          </p>

          <div className="mt-10 flex flex-col items-center gap-4">
            {isAvailable ? (
              <WhatsAppCta
                source={cta?.source ?? "faq_banner"}
                destination={cta?.destination}
                destinationTitle={cta?.destinationTitle}
                context={cta?.context}
                locale={explicitLocale}
                size="lg"
                variant="primary"
                phoneNumber={phoneNumber}
                aria-label={ctaAria}
              >
                {t.cta}
              </WhatsAppCta>
            ) : (
              <a
                href={`mailto:${email}?subject=${encodeURIComponent(t.emailSubject)}`}
                aria-label={t.emailAria(email)}
                className={`inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-brand-primary px-7 font-heading text-base font-semibold text-white shadow-md transition-colors duration-micro ease-standard hover:bg-brand-secondary motion-reduce:transition-none ${focus}`}
              >
                <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <span>{t.emailCta}</span>
              </a>
            )}
            <p className="text-sm font-medium text-white/90">{t.humanMessage}</p>
          </div>

          <div className="mt-12 flex flex-col items-center gap-6 border-t border-white/20 pt-8">
            <a
              href={`mailto:${email}`}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-md px-3 text-sm font-medium text-white/90 underline-offset-4 hover:underline ${focus}`}
            >
              <span>{t.emailLabel}:</span>
              <span className="break-all">{email}</span>
            </a>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/70">
                {t.socialTitle}
              </p>
              <ul className="flex flex-wrap justify-center gap-2">
                {institutionalInfo.socialLinks.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t.socialAria(social.name)}
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/30 bg-white/10 px-3 text-sm font-medium text-white transition-colors duration-micro ease-standard hover:bg-white/20 motion-reduce:transition-none ${focus}`}
                    >
                      <SocialIcon id={social.id} className="h-4 w-4 shrink-0" />
                      <span>{social.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
};
