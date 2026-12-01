export type ReviewsErrorCode =
  "config" | "invalid_grant" | "oauth" | "http" | "timeout" | "network" | "malformed";

/** Erro operacional sanitizado: nunca carrega corpo de resposta, URL, token ou credencial. */
export class ReviewsError extends Error {
  constructor(
    readonly code: ReviewsErrorCode,
    readonly status?: number
  ) {
    super(`google-reviews: ${code}${status ? ` (HTTP ${status})` : ""}`);
    this.name = "ReviewsError";
  }
}

export const REQUEST_TIMEOUT_MS = 5000;

/** `fetch` com timeout, sem cache persistente, convertendo falhas em `ReviewsError`. */
export async function safeFetch(url: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(url, {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const name = (error as { name?: string } | null)?.name;
    throw new ReviewsError(
      name === "TimeoutError" || name === "AbortError" ? "timeout" : "network"
    );
  }
}

export async function readJson(response: Response): Promise<Record<string, unknown>> {
  const body: unknown = await response.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ReviewsError("malformed", response.status);
  }
  return body as Record<string, unknown>;
}
