"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/shared/ui/Button/Button";
import { Container } from "@/shared/ui/Container/Container";
import { useLocale } from "@/core/i18n/LocaleContext";
import { useConsent } from "@/core/consent/useConsent";
import { cookieConsentCopy } from "@/content/cookieConsent";

const HIDDEN_PATHS = ["/preferencias-de-cookies", "/design-system"];

/**
 * Banner de consentimento (Rota A): aparece apenas quando ainda não há decisão
 * local salva. Aceitar e rejeitar têm o mesmo peso visual; nada é pré-marcado.
 */
export function ConsentBanner() {
  const pathname = usePathname();
  const { locale } = useLocale();
  const { hydrated, record, acceptAll, rejectAll } = useConsent();
  const [saveError, setSaveError] = useState(false);
  const copy = cookieConsentCopy[locale] || cookieConsentCopy.pt;

  if (!hydrated || (record !== null && !saveError)) return null;
  if (pathname && HIDDEN_PATHS.some((path) => pathname.startsWith(path))) return null;

  const handleAccept = () => setSaveError(!acceptAll().persisted);
  const handleReject = () => setSaveError(!rejectAll().persisted);

  return (
    <aside
      aria-label={copy.bannerAria}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 shadow-lg backdrop-blur motion-reduce:backdrop-blur-none"
    >
      <Container size="lg" className="py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-1.5">
            <h2 className="font-heading text-base font-bold tracking-tight text-foreground sm:text-lg">
              {copy.bannerTitle}
            </h2>
            <p className="text-sm leading-relaxed text-foreground-muted">
              {copy.bannerDescription}
            </p>
            {saveError && (
              <p role="alert" className="text-sm font-medium text-foreground">
                {copy.saveErrorMessage}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={handleAccept}>
              {copy.acceptAll}
            </Button>
            <Button variant="primary" size="sm" onClick={handleReject}>
              {copy.rejectAll}
            </Button>
            <Link
              href="/preferencias-de-cookies"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
            >
              {copy.customize}
            </Link>
          </div>
        </div>
      </Container>
    </aside>
  );
}
