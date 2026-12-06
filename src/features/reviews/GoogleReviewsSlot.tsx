import React, { Suspense } from "react";
import { connection } from "next/server";
import { getReviewsMode } from "./config.server";
import { getPublicReviews, hasReviewsToLoad } from "./provider.server";
import { ReviewsContent, ReviewsSkeleton } from "./ReviewsContent";

async function LoadedReviews() {
  // Conteúdo real nunca entra no HTML estático/ISR: força render por requisição.
  // Fica fora de try/catch para o Next detectar a rota como dinâmica.
  if (getReviewsMode() === "live") await connection();
  return <ReviewsContent data={await getPublicReviews()} />;
}

/** Server Component. Sem nada a carregar, devolve o fallback na hora e a página segue estática. */
export function GoogleReviewsSlot() {
  if (!hasReviewsToLoad()) return <ReviewsContent data={{ status: "unavailable" }} />;
  return (
    <Suspense fallback={<ReviewsSkeleton />}>
      <LoadedReviews />
    </Suspense>
  );
}
