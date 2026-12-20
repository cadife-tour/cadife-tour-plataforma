import React, { Suspense } from "react";
import { connection } from "next/server";
import type { Locale } from "@/content/types";
import { getReviewsMode } from "./config.server";
import { getPublicReviews, hasReviewsToLoad } from "./provider.server";
import { ReviewsContent, ReviewsSkeleton } from "./ReviewsContent";

export interface GoogleReviewsSlotProps {
  /** Idioma explícito da rota (landings); na home, segue o seletor global. */
  locale?: Locale;
}

async function LoadedReviews({ locale }: GoogleReviewsSlotProps) {
  // Conteúdo real nunca entra no HTML estático/ISR: força render por requisição.
  // Fica fora de try/catch para o Next detectar a rota como dinâmica.
  if (getReviewsMode() === "live") await connection();
  return <ReviewsContent data={await getPublicReviews()} locale={locale} />;
}

/** Server Component. Sem nada a carregar, devolve o fallback na hora e a página segue estática. */
export function GoogleReviewsSlot({ locale }: GoogleReviewsSlotProps = {}) {
  if (!hasReviewsToLoad())
    return <ReviewsContent data={{ status: "unavailable" }} locale={locale} />;
  return (
    <Suspense fallback={<ReviewsSkeleton locale={locale} />}>
      <LoadedReviews locale={locale} />
    </Suspense>
  );
}
