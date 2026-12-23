"use client";

import React from "react";
import Link from "next/link";
import { Container } from "@/shared/ui/Container/Container";
import { WhatsAppCta } from "@/shared/ui/WhatsAppCta";
import { contactInfo, institutionalInfo } from "@/content/data";
import { SocialIcon } from "@/shared/ui/SocialIcon";
import { useLocale } from "@/core/i18n/LocaleContext";
import { trackEvent } from "@/core/analytics";

const linkClass =
  "inline-flex min-h-[44px] items-center rounded py-0.5 transition-colors duration-micro ease-standard hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none";

/** Âncoras reais da landing (ids em DestinationsSection, HowItWorks, AboutAndTrust e FaqAndCta). */
const NAV_ITEMS = [
  { href: "/#destinos", key: "destinations" },
  { href: "/#como-funciona", key: "howItWorks" },
  { href: "/#agencia", key: "about" },
  { href: "/#faq", key: "faq" },
] as const;

export const Footer: React.FC = () => {
  const { locale } = useLocale();

  const labels = {
    pt: {
      tagline: `Uma experiência. Uma nova memória. Desde ${institutionalInfo.foundedYear}.`,
      socialTitle: "Redes sociais",
      socialAria: (name: string) => `${name} da CADIFE Tour (abre em nova aba)`,
      contactTitle: "Atendimento & Contato",
      phoneAria: (phone: string) => `Telefone oficial e WhatsApp: ${phone}`,
      navTitle: "Navegação",
      destinations: "Destinos em Destaque",
      howItWorks: "Como Funciona",
      about: "A Agência",
      faq: "Dúvidas Frequentes",
      legalTitle: "Segurança & Conformidade",
      cnpjLabel: "CNPJ",
      municipalRegLabel: "Inscrição Municipal",
      cadasturLabel: "Cadastur",
      cadasturVerifyAria: (number: string) =>
        `Consultar registro Cadastur ${number} no site oficial (abre em nova aba)`,
      privacyPolicy: "Política de Privacidade",
      privacyPolicyAria: "Política de Privacidade da CADIFE Tour (abre em nova aba)",
      cookiePreferences: "Preferências de Cookies",
      rights: "Todos os direitos reservados.",
      whatsappBtn: "Chamar no WhatsApp",
      whatsappAria: "Chamar no WhatsApp (abre em nova aba)",
    },
    en: {
      tagline: `A new experience. A new memory. Since ${institutionalInfo.foundedYear}.`,
      socialTitle: "Social channels",
      socialAria: (name: string) => `CADIFE Tour on ${name} (opens in new tab)`,
      contactTitle: "Contact & Support",
      phoneAria: (phone: string) => `Official phone and WhatsApp: ${phone}`,
      navTitle: "Navigation",
      destinations: "Featured Destinations",
      howItWorks: "How It Works",
      about: "About Us",
      faq: "FAQ",
      legalTitle: "Safety & Compliance",
      cnpjLabel: "CNPJ (Tax ID)",
      municipalRegLabel: "Municipal Registration",
      cadasturLabel: "Cadastur",
      cadasturVerifyAria: (number: string) =>
        `Verify Cadastur registration ${number} on the official portal (opens in new tab)`,
      privacyPolicy: "Privacy Policy",
      privacyPolicyAria: "CADIFE Tour Privacy Policy (opens in new tab)",
      cookiePreferences: "Cookie Preferences",
      rights: "All rights reserved.",
      whatsappBtn: "Contact via WhatsApp",
      whatsappAria: "Contact via WhatsApp (opens in new tab)",
    },
    es: {
      tagline: `Una nueva experiencia. Un nuevo recuerdo. Desde ${institutionalInfo.foundedYear}.`,
      socialTitle: "Redes sociales",
      socialAria: (name: string) => `${name} de CADIFE Tour (abre en nueva pestaña)`,
      contactTitle: "Atención y Contacto",
      phoneAria: (phone: string) => `Teléfono oficial y WhatsApp: ${phone}`,
      navTitle: "Navegación",
      destinations: "Destinos Destacados",
      howItWorks: "Cómo Funciona",
      about: "La Agencia",
      faq: "Preguntas Frecuentes",
      legalTitle: "Seguridad y Cumplimiento",
      cnpjLabel: "CNPJ",
      municipalRegLabel: "Inscripción Municipal",
      cadasturLabel: "Cadastur",
      cadasturVerifyAria: (number: string) =>
        `Consultar registro Cadastur ${number} en el sitio oficial (abre en nueva pestaña)`,
      privacyPolicy: "Política de Privacidad",
      privacyPolicyAria: "Política de Privacidad de CADIFE Tour (abre en nueva pestaña)",
      cookiePreferences: "Preferencias de Cookies",
      rights: "Todos los derechos reservados.",
      whatsappBtn: "Contactar por WhatsApp",
      whatsappAria: "Contactar por WhatsApp (abre en nueva pestaña)",
    },
  };

  const t = labels[locale] || labels.pt;
  const whatsappDisplay = contactInfo.whatsappDisplay || institutionalInfo.whatsapp.formatted;
  const rawPhone = (contactInfo.whatsappNumber || institutionalInfo.whatsapp.raw).replace(
    /\D/g,
    ""
  );

  return (
    <footer className="border-t border-border bg-background py-16 text-foreground-muted">
      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Brand & Social */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/brand/cadife-icon-192.png"
                alt={institutionalInfo.brandName}
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <span className="text-xl font-bold tracking-tight text-foreground">
                CADIFE <span className="font-medium text-brand-primary">Tour</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-foreground-muted">{t.tagline}</p>

            <div className="pt-1">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                {t.socialTitle}
              </p>
              <ul className="flex flex-wrap gap-2">
                {institutionalInfo.socialLinks.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t.socialAria(social.name)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground-muted transition-colors duration-micro ease-standard hover:border-brand-accent/50 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none"
                    >
                      <SocialIcon id={social.id} />
                      <span>{social.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 2. Navegação */}
          <nav aria-labelledby="footer-navTitle" className="space-y-3">
            <h2
              id="footer-navTitle"
              className="text-xs font-bold uppercase tracking-wider text-foreground"
            >
              {t.navTitle}
            </h2>
            <ul className="space-y-0.5 text-sm">
              {NAV_ITEMS.map(({ href, key }) => (
                <li key={href}>
                  <a
                    href={href}
                    className={linkClass}
                    onClick={() =>
                      trackEvent("section_navigation", {
                        section_id: href.replace("/#", ""),
                        source: "footer",
                        locale,
                      })
                    }
                  >
                    {t[key]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* 3. Contato Oficial */}
          <div className="space-y-3">
            <h2
              id="footer-contactTitle"
              className="text-xs font-bold uppercase tracking-wider text-foreground"
            >
              {t.contactTitle}
            </h2>
            <ul className="space-y-0.5 text-sm">
              <li>
                <WhatsAppCta
                  source="footer"
                  variant="link"
                  showIcon={false}
                  className="min-h-[44px] py-0.5 font-medium"
                  aria-label={t.whatsappAria}
                >
                  {t.whatsappBtn} →
                </WhatsAppCta>
              </li>
              <li>
                <a
                  href={`tel:+${rawPhone}`}
                  aria-label={t.phoneAria(whatsappDisplay)}
                  className={linkClass}
                >
                  {whatsappDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contactInfo.email}`}
                  className={`${linkClass} [overflow-wrap:anywhere]`}
                >
                  {contactInfo.email}
                </a>
              </li>
              <li className="pt-2 text-xs leading-relaxed text-foreground-muted">
                <address className="not-italic">
                  <p>{institutionalInfo.fiscalAddress.formattedLine1}</p>
                  <p>{institutionalInfo.fiscalAddress.formattedLine2}</p>
                </address>
              </li>
            </ul>
          </div>

          {/* 4. Conformidade, Registro Oficial e Políticas */}
          <div className="space-y-3">
            <h2
              id="footer-legalTitle"
              className="text-xs font-bold uppercase tracking-wider text-foreground"
            >
              {t.legalTitle}
            </h2>
            <ul className="space-y-0.5 text-sm">
              <li>
                <a
                  href={institutionalInfo.legalLinks.privacyPolicyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.privacyPolicyAria}
                  className={linkClass}
                >
                  {t.privacyPolicy} ↗
                </a>
              </li>
              <li>
                <Link
                  href={institutionalInfo.legalLinks.cookiePreferencesUrl}
                  className={linkClass}
                >
                  {t.cookiePreferences}
                </Link>
              </li>
            </ul>

            <dl className="space-y-1 pt-2 text-xs leading-relaxed text-foreground-muted">
              <div>
                <dt className="inline font-semibold text-foreground-muted">{t.cnpjLabel}: </dt>
                <dd className="inline">{institutionalInfo.cnpj}</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-foreground-muted">
                  {t.municipalRegLabel}:{" "}
                </dt>
                <dd className="inline">{institutionalInfo.municipalRegistration}</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-foreground-muted">{t.cadasturLabel}: </dt>
                <dd className="inline">
                  <a
                    href={institutionalInfo.cadastur.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t.cadasturVerifyAria(institutionalInfo.cadastur.number)}
                    className="inline-block py-2 underline underline-offset-2 transition-colors duration-micro ease-standard hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none"
                  >
                    {institutionalInfo.cadastur.number}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-14 border-t border-border/50 pt-8 text-xs text-foreground-muted">
          <p>
            © {new Date().getFullYear()} {institutionalInfo.brandName}. {t.rights}
          </p>
        </div>
      </Container>
    </footer>
  );
};
