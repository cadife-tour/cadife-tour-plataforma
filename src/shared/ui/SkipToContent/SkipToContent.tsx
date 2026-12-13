"use client";

import React from "react";
import { useLocale } from "@/core/i18n/LocaleContext";

const labels = {
  pt: "Pular para o conteúdo principal",
  en: "Skip to main content",
  es: "Saltar al contenido principal",
};

export const SkipToContent: React.FC = () => {
  const { locale } = useLocale();
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-brand-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-background focus:shadow-lg focus:outline-none"
    >
      {labels[locale]}
    </a>
  );
};
