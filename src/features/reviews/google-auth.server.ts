import "server-only";
import type { GoogleCredentials } from "./config.server";
import { ReviewsError, readJson, safeFetch } from "./errors";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
/** Renova um pouco antes de expirar para não usar um token no limite. */
const EXPIRY_MARGIN_MS = 60_000;

// Somente em memória: o Access Token nunca é persistido nem enviado ao navegador.
let cached: { token: string; expiresAt: number } | null = null;
let pending: Promise<string> | null = null;

export function clearAccessToken(): void {
  cached = null;
}

async function refreshAccessToken(credentials: GoogleCredentials): Promise<string> {
  const response = await safeFetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
      refresh_token: credentials.refreshToken,
      grant_type: "refresh_token",
    }).toString(),
  });

  if (!response.ok) {
    const body = await readJson(response).catch(() => null);
    // `invalid_grant`: Refresh Token expirado ou revogado (7 dias no modo Testing).
    const code = body?.error === "invalid_grant" ? "invalid_grant" : "oauth";
    throw new ReviewsError(code, response.status);
  }

  const { access_token: token, expires_in: expiresIn } = await readJson(response);
  if (typeof token !== "string" || !token || typeof expiresIn !== "number") {
    throw new ReviewsError("malformed", response.status);
  }
  cached = { token, expiresAt: Date.now() + expiresIn * 1000 - EXPIRY_MARGIN_MS };
  return token;
}

/** Reaproveita o token válido e compartilha uma única renovação entre chamadas simultâneas. */
export function getAccessToken(credentials: GoogleCredentials): Promise<string> {
  if (cached && Date.now() < cached.expiresAt) return Promise.resolve(cached.token);
  pending ??= refreshAccessToken(credentials).finally(() => {
    pending = null;
  });
  return pending;
}
