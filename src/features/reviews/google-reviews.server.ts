import "server-only";
import type { GoogleCredentials, GoogleProfile } from "./config.server";
import { ReviewsError, readJson, safeFetch } from "./errors";
import { clearAccessToken, getAccessToken } from "./google-auth.server";
import { normalizePage } from "./normalize";
import type { ReviewsSummary } from "./types";

export const PAGE_SIZE = 10;

export function reviewsUrl({ accountId, locationId }: GoogleProfile, pageToken?: string): string {
  const url = new URL(
    `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews`
  );
  url.searchParams.set("pageSize", String(PAGE_SIZE));
  // Ordem explícita: não depende do padrão da API.
  url.searchParams.set("orderBy", "updateTime desc");
  if (pageToken) url.searchParams.set("pageToken", pageToken);
  return url.href;
}

/** GET autenticado; um 401 descarta o token em memória e tenta uma única vez. */
export async function googleGet(
  url: string,
  credentials: GoogleCredentials,
  canRetry = true
): Promise<Record<string, unknown>> {
  const token = await getAccessToken(credentials);
  const response = await safeFetch(url, { headers: { Authorization: `Bearer ${token}` } });

  if (response.status === 401) {
    clearAccessToken();
    if (canRetry) return googleGet(url, credentials, false);
  }
  if (!response.ok) throw new ReviewsError("http", response.status);
  return readJson(response);
}

export interface FetchedReviews extends ReviewsSummary {
  /** true quando uma página seguinte falhou e o resultado ficou incompleto. */
  paginationFailed: boolean;
  /** Nomes de recurso crus, apenas para conferência do perfil no servidor. */
  resourceNames: string[];
}

/**
 * Lê até `maxPages` páginas, na ordem da API (atualizadas mais recentemente primeiro, via orderBy).
 * Falha na primeira página é erro; nas seguintes, mantém o que já foi lido.
 */
export async function fetchGoogleReviews(
  credentials: GoogleCredentials,
  profile: GoogleProfile,
  { maxPages = 1 }: { maxPages?: number } = {}
): Promise<FetchedReviews> {
  const resourceNames: string[] = [];
  const collect = (body: Record<string, unknown>) => {
    const page = normalizePage(body);
    for (const raw of (body.reviews ?? []) as Array<{ name?: unknown } | null>) {
      if (typeof raw?.name === "string") resourceNames.push(raw.name);
    }
    return page;
  };
  const nextToken = (body: Record<string, unknown>) =>
    typeof body.nextPageToken === "string" ? body.nextPageToken : undefined;

  let body = await googleGet(reviewsUrl(profile), credentials);
  const summary = collect(body);
  let paginationFailed = false;

  for (let pages = 1, token = nextToken(body); token && pages < maxPages; pages++) {
    try {
      body = await googleGet(reviewsUrl(profile, token), credentials);
      summary.reviews.push(...collect(body).reviews);
      token = nextToken(body);
    } catch (error) {
      if (!(error instanceof ReviewsError)) throw error;
      paginationFailed = true;
      break;
    }
  }

  return { ...summary, paginationFailed, resourceNames };
}
