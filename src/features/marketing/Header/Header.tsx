"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LanguageSelector } from "@/shared/ui/LanguageSelector/LanguageSelector";
import { LiquidGlassSurface, glassPresets } from "@/shared/ui/LiquidGlass/LiquidGlassSurface";
import { WhatsAppCta } from "@/shared/ui/WhatsAppCta";
import { useLocale } from "@/core/i18n/LocaleContext";
import { trackEvent } from "@/core/analytics";
import type { Locale } from "@/content/types";

interface NavItem {
  key: "travel" | "testimonials" | "contact" | "about";
  sectionId: string;
}

const navigationItems: NavItem[] = [
  { key: "travel", sectionId: "destinos" },
  { key: "testimonials", sectionId: "depoimentos" },
  { key: "contact", sectionId: "contato" },
  { key: "about", sectionId: "agencia" },
];

const hrefForSection = (sectionId: string) => `/#${sectionId}`;

const labels: Record<
  Locale,
  Record<
    NavItem["key"] | "cta" | "ctaAria" | "menuOpen" | "menuClose" | "nav" | "navMobile" | "home",
    string
  >
> = {
  pt: {
    travel: "Viagens",
    testimonials: "Depoimentos",
    contact: "Contato",
    about: "Sobre nós",
    cta: "Planeje sua viagem",
    ctaAria: "Planeje sua viagem no WhatsApp (abre em nova aba)",
    menuOpen: "Abrir menu de navegação",
    menuClose: "Fechar menu de navegação",
    nav: "Navegação Principal",
    navMobile: "Navegação Principal (móvel)",
    home: "CADIFE Tour — Início",
  },
  en: {
    travel: "Travel",
    testimonials: "Testimonials",
    contact: "Contact",
    about: "About Us",
    cta: "Plan Your Trip",
    ctaAria: "Plan Your Trip on WhatsApp (opens in new tab)",
    menuOpen: "Open navigation menu",
    menuClose: "Close navigation menu",
    nav: "Main navigation",
    navMobile: "Main navigation (mobile)",
    home: "CADIFE Tour — Home",
  },
  es: {
    travel: "Viajes",
    testimonials: "Testimonios",
    contact: "Contacto",
    about: "Sobre Nosotros",
    cta: "Planifica tu Viaje",
    ctaAria: "Planifica tu Viaje en WhatsApp (abre en nueva pestaña)",
    menuOpen: "Abrir menú de navegación",
    menuClose: "Cerrar menú de navegación",
    nav: "Navegación principal",
    navMobile: "Navegación principal (móvil)",
    home: "CADIFE Tour — Inicio",
  },
};

export const Header: React.FC = () => {
  const { locale } = useLocale();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuId = useId();
  const pathname = usePathname();

  const t = labels[locale] || labels.pt;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Estado ativo: refaz a observação a cada rota (o Header persiste no RootLayout).
  useEffect(() => {
    setIsMenuOpen(false);

    const sections = navigationItems
      .map((item) => document.getElementById(item.sectionId))
      .filter((el): el is HTMLElement => el !== null);

    const fromHash = () => {
      const id = window.location.hash.slice(1);
      setActiveSectionId(navigationItems.some((item) => item.sectionId === id) ? id : null);
    };

    if (
      typeof (window as Window & { IntersectionObserver?: unknown }).IntersectionObserver ===
      "undefined"
    ) {
      fromHash();
      window.addEventListener("hashchange", fromHash);
      return () => window.removeEventListener("hashchange", fromHash);
    }

    if (sections.length === 0) {
      setActiveSectionId(null);
      return;
    }

    const intersecting = new Set<HTMLElement>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) intersecting.add(el);
          else intersecting.delete(el);
        });
        // Seções aninhadas (depoimentos dentro de agência): vence a menor; empate, a mais recente.
        const current = [...intersecting].reduce<HTMLElement | null>(
          (best, el) => (!best || el.offsetHeight <= best.offsetHeight ? el : best),
          null
        );
        if (current) setActiveSectionId(current.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (typeof window === "undefined" || !isMenuOpen) return;

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMenuOpen(false);
    };

    desktopQuery.addEventListener("change", handleChange);
    return () => desktopQuery.removeEventListener("change", handleChange);
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 w-full px-2 transition-all duration-reveal ease-standard motion-reduce:transition-none sm:px-4 lg:px-0 ${
        isScrolled ? "pt-2" : "pt-3 sm:pt-4"
      }`}
    >
      {/* Esfumado atrás da pílula (PR #77): o conteúdo some antes de encostar na barra. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-[var(--nav-scrim-height)] bg-gradient-to-b from-background/90 via-background/50 to-transparent transition-opacity duration-reveal motion-reduce:transition-none ${
          isScrolled ? "opacity-100" : "opacity-0"
        }`}
      />
      {/* z-10: o menu de idiomas abre sobre o painel móvel, que vem depois no DOM. */}
      <div className="relative z-10 mx-auto w-full lg:w-[var(--header-desktop-width)]">
        <LiquidGlassSurface
          look={isScrolled ? glassPresets.navScrolled : glassPresets.nav}
          data-elevated={isScrolled}
          className="liquid-glass-nav grid h-14 grid-cols-[1fr_auto] items-center gap-4 rounded-full pl-4 pr-2 sm:h-16 sm:pl-5 sm:pr-3 lg:h-[clamp(4rem,3.2vw,5rem)] lg:grid-cols-[1fr_auto_1fr] lg:px-[clamp(1.25rem,1.5vw,2.5rem)]"
        >
          {/* Logo */}
          <div className="flex items-center justify-self-start">
            <a
              href="/"
              className="group rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              aria-label={t.home}
            >
              <Image
                src="/assets/brand/cadife-logo-horizontal.webp"
                alt="CADIFE Tour"
                width={160}
                height={40}
                priority
                className="h-7 w-auto object-contain transition-transform duration-reveal ease-standard group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none sm:h-9 lg:h-[clamp(2.25rem,2vw,3rem)]"
              />
            </a>
          </div>

          {/* Desktop Navigation (centered) */}
          <nav
            className="hidden items-center gap-1 justify-self-center lg:flex lg:gap-[clamp(0.25rem,0.5vw,0.75rem)]"
            aria-label={t.nav}
          >
            {navigationItems.map((item) => {
              const isActive = activeSectionId === item.sectionId;
              return (
                <a
                  key={item.key}
                  href={hrefForSection(item.sectionId)}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() =>
                    trackEvent("section_navigation", {
                      section_id: item.sectionId,
                      source: "header",
                      locale,
                    })
                  }
                  className={`rounded-full px-3.5 py-2 font-heading text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white lg:text-[clamp(0.875rem,0.35vw+0.55rem,1.125rem)] ${
                    isActive
                      ? "bg-white/15 text-white"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {t[item.key]}
                </a>
              );
            })}
          </nav>

          {/* Actions: Language Selector & WhatsApp CTA */}
          <div className="flex items-center gap-3 justify-self-end">
            <LanguageSelector className="hidden lg:inline-block" />
            <WhatsAppCta
              source="header_nav"
              size="sm"
              variant="primary"
              className="hidden rounded-full lg:inline-flex"
              aria-label={t.ctaAria}
            >
              {t.cta}
            </WhatsAppCta>

            {/* Mobile: language + menu toggle */}
            <LanguageSelector className="lg:hidden" />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-controls={mobileMenuId}
              data-menu-toggle
              aria-label={isMenuOpen ? t.menuClose : t.menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none lg:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                {isMenuOpen ? (
                  <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </LiquidGlassSurface>
      </div>

      {/* Sem JavaScript o painel móvel não existe: links essenciais e CTA ficam em <noscript>. */}
      <noscript>
        <style>{"[data-menu-toggle]{display:none}"}</style>
        <nav
          aria-label={t.navMobile}
          className="mx-auto mt-2 flex w-full max-w-7xl flex-wrap justify-center gap-2 rounded-3xl bg-black/70 px-3 py-3 lg:hidden"
        >
          {navigationItems.map((item) => (
            <a
              key={item.key}
              href={hrefForSection(item.sectionId)}
              className="rounded-full px-3 py-2 font-heading text-base font-semibold text-white"
            >
              {t[item.key]}
            </a>
          ))}
          <WhatsAppCta
            source="header_nav"
            size="md"
            variant="primary"
            className="rounded-full"
            aria-label={t.ctaAria}
          >
            {t.cta}
          </WhatsAppCta>
        </nav>
      </noscript>

      {/* Mobile Navigation Panel */}
      <div
        id={mobileMenuId}
        className={`mx-auto w-full max-w-7xl overflow-hidden transition-[max-height] duration-reveal ease-standard motion-reduce:transition-none lg:hidden ${
          isMenuOpen ? "max-h-[calc(100dvh-5.25rem)] sm:max-h-[calc(100dvh-6rem)]" : "max-h-0"
        }`}
      >
        {isMenuOpen && (
          <LiquidGlassSurface
            as="nav"
            look={glassPresets.menu}
            aria-label={t.navMobile}
            className="liquid-glass-strong mt-2 flex max-h-[calc(100dvh-5.75rem)] flex-col gap-1 overflow-y-auto overscroll-contain rounded-3xl px-3 py-3 sm:max-h-[calc(100dvh-6.5rem)]"
            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
          >
            {navigationItems.map((item) => {
              const isActive = activeSectionId === item.sectionId;
              return (
                <a
                  key={item.key}
                  href={hrefForSection(item.sectionId)}
                  onClick={() => {
                    trackEvent("section_navigation", {
                      section_id: item.sectionId,
                      source: "header",
                      locale,
                    });
                    closeMenu();
                  }}
                  aria-current={isActive ? "location" : undefined}
                  className={`rounded-2xl px-3 py-3 font-heading text-base font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                    isActive
                      ? "bg-white/10 text-brand-accent-text"
                      : "text-white/85 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {t[item.key]}
                </a>
              );
            })}
            <WhatsAppCta
              source="header_nav"
              size="md"
              variant="primary"
              onClick={closeMenu}
              className="mt-3 w-full rounded-full"
              aria-label={t.ctaAria}
            >
              {t.cta}
            </WhatsAppCta>
          </LiquidGlassSurface>
        )}
      </div>
    </header>
  );
};
