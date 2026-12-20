"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/content/types";
import { destinationLocaleFromPath, isPrefixedLocale } from "@/core/routing/destinations";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

interface LocaleProviderProps {
  children: React.ReactNode;
  initialLocale?: Locale;
  persistPreference?: boolean;
  syncDocumentLanguage?: boolean;
}

const STORAGE_KEY = "cadife_locale";

const isLocale = (value: unknown): value is Locale =>
  value === "pt" || value === "en" || value === "es";

/** Primeira preferência suportada do navegador (`es-AR` → `es`); sem nenhuma, português. */
export function detectBrowserLocale(
  languages: readonly string[] | undefined = navigator.languages,
  language: string | undefined = navigator.language
): Locale {
  const preferred = languages?.length ? languages : [language ?? ""];
  return preferred.map((tag) => tag.split("-")[0]!.toLowerCase()).find(isLocale) ?? "pt";
}

/** Escolha manual salva; storage bloqueado ou valor inválido contam como ausente. */
function readSavedLocale(): Locale | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isLocale(saved) ? saved : null;
  } catch {
    return null;
  }
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "pt",
  setLocale: () => {},
});

export const LocaleProvider: React.FC<LocaleProviderProps> = ({
  children,
  initialLocale,
  persistPreference = true,
  syncDocumentLanguage = true,
}) => {
  const [locale, setLocaleState] = useState<Locale>(initialLocale || "pt");
  const pathname = usePathname();

  // Em landing de destino o idioma é o da URL. Sem isso, uma preferência EN
  // salva trocaria hero/header de `/destinos/<slug>` enquanto o corpo (servido
  // no idioma da rota) continuaria em português.
  const routeLocale = destinationLocaleFromPath(pathname ?? "");
  const effectiveLocale = routeLocale ?? locale;

  useEffect(() => {
    if (routeLocale) return;
    // Roda só no cliente, após a hidratação: o HTML estático continua em PT.
    // Escolha manual vence; a detecção nunca é gravada, para não virar "escolha".
    if (!persistPreference || initialLocale) return;

    setLocaleState(readSavedLocale() ?? detectBrowserLocale());
  }, [initialLocale, persistPreference, routeLocale]);

  // Quem chega por `/en` ou `/es` continua nesse idioma ao voltar para a home.
  // Landing PT não grava nada: a preferência salva do visitante é preservada.
  useEffect(() => {
    if (!routeLocale || !persistPreference || !isPrefixedLocale(routeLocale)) return;
    try {
      localStorage.setItem(STORAGE_KEY, routeLocale);
    } catch {
      // Storage bloqueado: o idioma da rota vale só para esta visita.
    }
  }, [routeLocale, persistPreference]);

  useEffect(() => {
    if (!syncDocumentLanguage) return;

    // Sincronização dinâmica do atributo lang no DOM (ISS-01)
    if (typeof document !== "undefined") {
      const htmlLangMap: Record<Locale, string> = {
        pt: "pt-BR",
        en: "en",
        es: "es",
      };
      document.documentElement.lang = htmlLangMap[effectiveLocale] ?? "pt-BR";
    }
  }, [effectiveLocale, syncDocumentLanguage]);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    if (!persistPreference) return;
    try {
      localStorage.setItem(STORAGE_KEY, newLocale);
    } catch {
      // Storage bloqueado: a escolha vale até o fim da visita.
    }
  };

  return (
    <LocaleContext.Provider value={{ locale: effectiveLocale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
};

export const useLocale = (): LocaleContextValue => useContext(LocaleContext);
