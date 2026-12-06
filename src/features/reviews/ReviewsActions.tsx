"use client";

import React from "react";
import { contactInfo } from "@/content/data";
import { trackEvent } from "@/core/analytics";
import { useLocale } from "@/core/i18n/LocaleContext";
import { Button } from "@/shared/ui/Button/Button";
import { reviewsLabels } from "./labels";

/** Links reais (funcionam sem JavaScript e sem a API); o clique só registra telemetria. */
export function ReviewsActions() {
  const { locale } = useLocale();
  const t = reviewsLabels[locale];
  const actions = [
    {
      href: contactInfo.googleReviewsUrl,
      text: t.seeAll,
      aria: t.seeAllAria,
      event: "google_reviews_clicked",
      variant: "outline",
    },
    {
      href: contactInfo.googleWriteReviewUrl,
      text: t.write,
      aria: t.writeAria,
      event: "google_write_review_clicked",
      variant: "primary",
    },
  ] as const;

  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      {actions.map((action) => (
        <Button key={action.event} asChild variant={action.variant}>
          <a
            href={action.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={action.aria}
            onClick={() => trackEvent(action.event, { locale })}
          >
            {action.text}
          </a>
        </Button>
      ))}
    </div>
  );
}
