import { ReviewsError } from "./errors";
import type { Review, ReviewsSummary } from "./types";

const STARS: Record<string, Review["rating"]> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

const asText = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value : null;

/** Aceita apenas avatares HTTPS servidos pelo próprio Google. */
function safeAvatarUrl(value: unknown): string | null {
  try {
    const url = new URL(String(value));
    return url.protocol === "https:" && url.hostname.endsWith(".googleusercontent.com")
      ? url.href
      : null;
  } catch {
    return null;
  }
}

/**
 * Lista branca de campos: identificadores, respostas e URLs administrativas são descartados.
 * Retorna null apenas quando não há nota utilizável; nunca filtra pelo valor da nota.
 */
export function normalizeReview(raw: unknown): Review | null {
  const review = asRecord(raw);
  const rating = STARS[String(review.starRating)];
  if (!rating) return null;

  const reviewer = asRecord(review.reviewer);
  const isAnonymous = reviewer.isAnonymous === true;
  const date = asText(review.createTime);

  return {
    rating,
    author: isAnonymous ? null : asText(reviewer.displayName),
    avatarUrl: isAnonymous ? null : safeAvatarUrl(reviewer.profilePhotoUrl),
    date: date && !Number.isNaN(Date.parse(date)) ? date : null,
    // O comentário é preservado como veio, inclusive traduções fornecidas pelo Google.
    comment: asText(review.comment),
  };
}

/** Valida uma página de `reviews.list`. Um perfil sem avaliações responde `{}`. */
export function normalizePage(body: Record<string, unknown>): ReviewsSummary {
  const { reviews = [], averageRating, totalReviewCount = 0 } = body;
  const total = typeof totalReviewCount === "number" ? totalReviewCount : -1;
  const average = typeof averageRating === "number" ? averageRating : null;

  if (
    !Array.isArray(reviews) ||
    !Number.isInteger(total) ||
    total < 0 ||
    (average !== null && !(average >= 0 && average <= 5)) ||
    (total > 0 && average === null) ||
    (reviews.length > 0 && total === 0) ||
    "error" in body
  ) {
    throw new ReviewsError("malformed");
  }

  return {
    averageRating: total > 0 ? average : null,
    totalCount: total,
    reviews: reviews.map(normalizeReview).filter((review): review is Review => review !== null),
  };
}
