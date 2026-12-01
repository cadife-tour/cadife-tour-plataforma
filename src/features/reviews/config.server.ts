import "server-only";

export type ReviewsMode = "disabled" | "mock" | "live";

export interface GoogleCredentials {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
}

export interface GoogleProfile {
  accountId: string;
  locationId: string;
}

type Env = Record<string, string | undefined>;

/** Valor ausente ou desconhecido cai em `disabled`; `mock` nunca vale em build de produção. */
export function getReviewsMode(env: Env = process.env): ReviewsMode {
  const mode = env.GOOGLE_REVIEWS_MODE?.trim();
  if (mode === "live") return "live";
  if (mode === "mock" && env.NODE_ENV !== "production") return "mock";
  return "disabled";
}

/** Só o literal `true` libera a exibição pública de conteúdo obtido pela API. */
export function isPublicDisplayEnabled(env: Env = process.env): boolean {
  return env.GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED?.trim() === "true";
}

/** Retorna null se faltar qualquer variável ou se os IDs não forem numéricos. */
export function getLiveConfig(
  env: Env = process.env
): { credentials: GoogleCredentials; profile: GoogleProfile } | null {
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
  const refreshToken = env.GOOGLE_REFRESH_TOKEN?.trim();
  const accountId = env.GOOGLE_BUSINESS_ACCOUNT_ID?.trim();
  const locationId = env.GOOGLE_BUSINESS_LOCATION_ID?.trim();
  const isId = (value: string | undefined): value is string => /^\d+$/.test(value ?? "");

  if (!clientId || !clientSecret || !refreshToken || !isId(accountId) || !isId(locationId)) {
    return null;
  }
  return {
    credentials: { clientId, clientSecret, refreshToken },
    profile: { accountId, locationId },
  };
}
