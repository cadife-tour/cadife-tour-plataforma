"use client";

import React, { useState, useRef, useEffect } from "react";
import { useLocale } from "@/core/i18n/LocaleContext";
import { destinationPath, destinationSlugFromPath } from "@/core/routing/destinations";
import type { Locale } from "@/content/types";
import { trackEvent } from "@/core/analytics";
import { LiquidGlassSurface, glassPresets } from "@/shared/ui/LiquidGlass/LiquidGlassSurface";

interface LanguageOption {
  code: Locale;
  shortLabel: string;
  name: string;
  flag: React.ReactNode;
}

/**
 * Bandeiras SVG precisas, leves e nítidas em qualquer densidade de pixels.
 */
const BrazilFlag: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 720 504" className={className} aria-hidden="true" fill="none">
    <rect width="720" height="504" fill="#009b3a" rx="20" />
    <path d="M360 44L680 252L360 460L40 252Z" fill="#fedf00" />
    <circle cx="360" cy="252" r="126" fill="#002776" />
    <path
      d="M236 264C268 226 332 208 412 216C454 220 482 232 482 232"
      stroke="#ffffff"
      strokeWidth="14"
      strokeLinecap="round"
    />
  </svg>
);

const USAFlag: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 741 390" className={className} aria-hidden="true">
    <rect width="741" height="390" fill="#b22234" rx="20" />
    <path
      d="M0 30h741v30H0zM0 90h741v30H0zM0 150h741v30H0zM0 210h741v30H0zM0 270h741v30H0zM0 330h741v30H0z"
      fill="#ffffff"
    />
    <rect width="296" height="210" fill="#3c3b6e" rx="10" />
    <circle cx="60" cy="40" r="8" fill="#ffffff" />
    <circle cx="120" cy="40" r="8" fill="#ffffff" />
    <circle cx="180" cy="40" r="8" fill="#ffffff" />
    <circle cx="240" cy="40" r="8" fill="#ffffff" />
    <circle cx="90" cy="75" r="8" fill="#ffffff" />
    <circle cx="150" cy="75" r="8" fill="#ffffff" />
    <circle cx="210" cy="75" r="8" fill="#ffffff" />
    <circle cx="60" cy="110" r="8" fill="#ffffff" />
    <circle cx="120" cy="110" r="8" fill="#ffffff" />
    <circle cx="180" cy="110" r="8" fill="#ffffff" />
    <circle cx="240" cy="110" r="8" fill="#ffffff" />
    <circle cx="90" cy="145" r="8" fill="#ffffff" />
    <circle cx="150" cy="145" r="8" fill="#ffffff" />
    <circle cx="210" cy="145" r="8" fill="#ffffff" />
    <circle cx="60" cy="180" r="8" fill="#ffffff" />
    <circle cx="120" cy="180" r="8" fill="#ffffff" />
    <circle cx="180" cy="180" r="8" fill="#ffffff" />
    <circle cx="240" cy="180" r="8" fill="#ffffff" />
  </svg>
);

const SpainFlag: React.FC<{ className?: string }> = ({ className = "w-5 h-3.5" }) => (
  <svg viewBox="0 0 750 500" className={className} aria-hidden="true">
    <rect width="750" height="500" fill="#c60b1e" rx="20" />
    <rect y="125" width="750" height="250" fill="#ffc400" />
    <circle cx="180" cy="250" r="38" fill="#c60b1e" />
  </svg>
);

const languages: LanguageOption[] = [
  { code: "pt", shortLabel: "PT", name: "Português", flag: <BrazilFlag /> },
  { code: "en", shortLabel: "EN", name: "English", flag: <USAFlag /> },
  { code: "es", shortLabel: "ES", name: "Español", flag: <SpainFlag /> },
];

const selectorLabels: Record<Locale, { trigger: string; list: string }> = {
  pt: { trigger: "Idioma selecionado: {name}. Clique para alterar.", list: "Opções de idioma" },
  en: { trigger: "Selected language: {name}. Click to change.", list: "Language options" },
  es: {
    trigger: "Idioma seleccionado: {name}. Haz clic para cambiar.",
    list: "Opciones de idioma",
  },
};

export const LanguageSelector: React.FC<{
  className?: string;
  trackChanges?: boolean;
}> = ({ className = "", trackChanges = true }) => {
  const { locale, setLocale } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const labels = selectorLabels[locale] ?? selectorLabels.pt;

  const currentLanguage = languages.find((lang) => lang.code === locale) ?? languages[0]!;

  const handleSelect = (newLocale: Locale) => {
    if (newLocale !== locale && trackChanges) {
      trackEvent("language_change", {
        from_locale: locale,
        to_locale: newLocale,
      });
    }
    // Confirmar o idioma detectado também é escolha manual: precisa ser salvo.
    setLocale(newLocale);
    setIsOpen(false);
    triggerRef.current?.focus();

    // Landing de destino tem URL por idioma: trocar o idioma precisa levar à
    // variante correta para não servir conteúdo EN numa rota declarada PT.
    const slug = destinationSlugFromPath(window.location.pathname);
    if (slug) {
      const target = destinationPath(slug, newLocale);
      if (target !== window.location.pathname) window.location.assign(target);
    }
  };

  // Fecha o dropdown ao clicar fora, com Escape ou se a instância ficar oculta (troca de breakpoint)
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    // Captura + stopPropagation: Escape fecha só o dropdown, não o menu móvel por baixo.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleResize = () => {
      if (containerRef.current && containerRef.current.offsetParent === null) setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen]);

  // Padrão listbox: ao abrir, o foco vai para a opção selecionada.
  useEffect(() => {
    if (!isOpen) return;
    const options = containerRef.current?.querySelectorAll<HTMLElement>('[role="option"]');
    const selected = containerRef.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    (selected ?? options?.[0])?.focus();
  }, [isOpen]);

  const handleListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const options = Array.from(
      containerRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []
    );
    const index = options.indexOf(document.activeElement as HTMLElement);
    const move = (next: number) => {
      event.preventDefault();
      options[(next + options.length) % options.length]?.focus();
    };
    if (event.key === "ArrowDown") move(index + 1);
    else if (event.key === "ArrowUp") move(index - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(options.length - 1);
    else if (event.key === "Tab") setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative inline-block text-left ${className}`}>
      {/* Botão Gatilho do Dropdown */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={labels.trigger.replace("{name}", currentLanguage.name)}
        className="liquid-glass flex min-h-11 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-white transition-all duration-micro ease-standard hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary motion-reduce:transition-none"
      >
        <span className="shadow-xs rounded-xs flex items-center overflow-hidden">
          {currentLanguage.flag}
        </span>
        <span className="font-bold tracking-wide">{currentLanguage.shortLabel}</span>
        <svg
          className={`h-3.5 w-3.5 text-white/80 transition-transform duration-micro ease-standard motion-reduce:transition-none ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Menu Suspenso */}
      {isOpen && (
        <LiquidGlassSurface
          look={glassPresets.menu}
          role="listbox"
          aria-label={labels.list}
          onKeyDown={handleListKeyDown}
          className="liquid-glass-strong animate-in fade-in zoom-in-95 !absolute right-0 z-50 mt-2 w-44 origin-top-right rounded-2xl p-1.5 duration-micro motion-reduce:animate-none"
        >
          {languages.map((lang) => {
            const isSelected = lang.code === locale;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                lang={lang.code}
                tabIndex={-1}
                aria-selected={isSelected}
                onClick={() => handleSelect(lang.code)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-all duration-micro ease-standard motion-reduce:transition-none ${
                  isSelected
                    ? "shadow-xs bg-brand-primary font-semibold text-white"
                    : "text-white/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="rounded-xs shadow-xs flex items-center overflow-hidden">
                    {lang.flag}
                  </span>
                  <span>{lang.name}</span>
                </div>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    isSelected ? "text-white/90" : "text-white/50"
                  }`}
                >
                  {lang.shortLabel}
                </span>
              </button>
            );
          })}
        </LiquidGlassSurface>
      )}
    </div>
  );
};
