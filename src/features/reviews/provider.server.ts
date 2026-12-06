import "server-only";
import { getLiveConfig, getReviewsMode, isPublicDisplayEnabled } from "./config.server";
import { ReviewsError } from "./errors";
import { fetchGoogleReviews } from "./google-reviews.server";
import { demoReviews } from "./mock";
import type { ReviewsData } from "./types";

type Env = Record<string, string | undefined>;

const UNAVAILABLE: ReviewsData = { status: "unavailable" };

/** true quando há de fato algo a carregar para o site (demo, ou conteúdo real autorizado). */
export function hasReviewsToLoad(env: Env = process.env): boolean {
  const mode = getReviewsMode(env);
  if (mode === "mock") return true;
  return mode === "live" && isPublicDisplayEnabled(env) && getLiveConfig(env) !== null;
}

/** Única porta de saída de avaliações para o site. Nunca lança. */
export async function getPublicReviews(env: Env = process.env): Promise<ReviewsData> {
  if (!hasReviewsToLoad(env)) return UNAVAILABLE;

  if (getReviewsMode(env) === "mock") {
    const scenario = env.GOOGLE_REVIEWS_MOCK_SCENARIO?.trim();
    if (scenario === "error") return UNAVAILABLE;
    if (scenario === "slow") await new Promise((resolve) => setTimeout(resolve, 3000));
    const data =
      scenario === "empty" ? { averageRating: null, totalCount: 0, reviews: [] } : demoReviews;
    return { status: "ready", source: "demo", ...data };
  }

  const config = getLiveConfig(env)!;
  // Chamadas simultâneas compartilham uma única consulta; nada é guardado depois que ela termina.
  inflight ??= fetchLive(config).finally(() => {
    inflight = null;
  });
  return inflight;
}

let inflight: Promise<ReviewsData> | null = null;

async function fetchLive(
  config: NonNullable<ReturnType<typeof getLiveConfig>>
): Promise<ReviewsData> {
  try {
    const { averageRating, totalCount, reviews } = await fetchGoogleReviews(
      config.credentials,
      config.profile
    );
    return { status: "ready", source: "google", averageRating, totalCount, reviews };
  } catch (error) {
    // Log operacional: apenas código e status.
    console.warn(error instanceof ReviewsError ? error.message : "google-reviews: unexpected");
    return UNAVAILABLE;
  }
}
