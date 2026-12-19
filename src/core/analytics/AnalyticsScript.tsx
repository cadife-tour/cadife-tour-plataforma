"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { hasConsent } from "@/core/consent";
import { useConsent } from "@/core/consent/useConsent";
import { getAnalyticsConfig, type AnalyticsConfig } from "./config";

type UmamiBeforeSend = (
  type: string,
  payload: Record<string, unknown>
) => Record<string, unknown> | false;

interface UmamiTrackerConfig {
  websiteId: string;
  hostUrl: string;
  domains?: string[];
  autoTrack?: boolean;
  excludeSearch?: boolean;
  excludeHash?: boolean;
  saltRotation?: "hourly" | "daily" | "weekly" | "monthly";
  performance?: boolean;
  errors?: boolean;
  beforeSend?: UmamiBeforeSend;
}

declare global {
  interface Window {
    umamiConfig?: UmamiTrackerConfig;
  }
}

function configureUmami(config: AnalyticsConfig): void {
  const beforeSend: UmamiBeforeSend = (_type, payload) =>
    hasConsent("analytics") ? payload : false;
  window.umamiConfig = {
    websiteId: config.websiteId,
    hostUrl: config.hostUrl,
    ...(config.domains ? { domains: config.domains } : {}),
    autoTrack: true,
    excludeSearch: true,
    excludeHash: true,
    saltRotation: "daily",
    performance: false,
    errors: false,
    beforeSend,
  };
}

/**
 * Carrega o tracker Umami somente depois do consentimento da categoria
 * `analytics` (Rota A). O `beforeSend` bloqueia qualquer envio automático
 * posterior caso o consentimento seja revogado sem recarregar a página.
 */
export function AnalyticsScript() {
  const { hydrated, choices } = useConsent();
  const [loaded, setLoaded] = useState(false);
  const config = getAnalyticsConfig();

  useEffect(() => {
    if (!hydrated || !config || !choices.analytics || loaded) return;
    if (typeof window === "undefined") return;
    configureUmami(config);
    setLoaded(true);
  }, [hydrated, config, choices.analytics, loaded]);

  if (!config || !loaded) return null;

  return (
    <Script
      id="cadife-umami-analytics"
      src={config.scriptUrl}
      strategy="afterInteractive"
      data-website-id={config.websiteId}
      data-host-url={config.hostUrl}
    />
  );
}
