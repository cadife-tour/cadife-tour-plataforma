/**
 * Diagnóstico privado (somente leitura) da integração Google Reviews: `npm run reviews:diagnose`.
 * A saída é sanitizada: nunca imprime credenciais, tokens, comentários ou respostas brutas.
 */
import { contactInfo } from "@/content/data";
import { getLiveConfig } from "@/features/reviews/config.server";
import { ReviewsError } from "@/features/reviews/errors";
import { getAccessToken } from "@/features/reviews/google-auth.server";
import { fetchGoogleReviews, googleGet } from "@/features/reviews/google-reviews.server";

try {
  process.loadEnvFile(".env.local");
} catch {
  // Sem .env.local, valem apenas as variáveis já presentes no ambiente.
}

const REQUIRED = [
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_REFRESH_TOKEN",
  "GOOGLE_BUSINESS_ACCOUNT_ID",
  "GOOGLE_BUSINESS_LOCATION_ID",
];

async function main(): Promise<void> {
  console.log("Google Reviews diagnostics\n");
  const config = getLiveConfig();
  if (!config) {
    const missing = REQUIRED.filter((name) => !process.env[name]?.trim());
    console.log(
      missing.length
        ? `Config: MISSING ${missing.join(", ")} (preencha em .env.local)`
        : "Config: INVALID (os IDs de conta e local devem ser numéricos)"
    );
    process.exitCode = 1;
    return;
  }
  const { credentials, profile } = config;

  await getAccessToken(credentials);
  console.log("OAuth: OK (access token renovado)");

  const result = await fetchGoogleReviews(credentials, profile, { maxPages: 5 });
  console.log("Reviews endpoint: HTTP 200");

  // Confere se o local configurado é o do Place ID oficial (público, presente no link de avaliação).
  const expected = new URL(contactInfo.googleWriteReviewUrl).searchParams.get("placeid");
  const location = await googleGet(
    `https://mybusinessbusinessinformation.googleapis.com/v1/locations/${profile.locationId}?readMask=metadata`,
    credentials
  );
  const placeId = (location.metadata as { placeId?: string } | undefined)?.placeId;
  const prefix = `accounts/${profile.accountId}/locations/${profile.locationId}/reviews/`;
  const validProfile =
    placeId === expected && result.resourceNames.every((name) => name.startsWith(prefix));
  console.log(`Profile: ${validProfile ? "validated (Place ID oficial)" : "MISMATCH"}`);
  if (!validProfile) process.exitCode = 1;

  const { reviews } = result;
  console.log(`Average rating: ${result.averageRating ?? "n/a"}`);
  console.log(`Total reviews: ${result.totalCount}`);
  console.log(
    `Fetched reviews: ${reviews.length}${result.paginationFailed ? " (paginação incompleta)" : ""}`
  );
  console.log(
    `Without comment: ${reviews.filter((r) => !r.comment).length} | ` +
      `without avatar: ${reviews.filter((r) => !r.avatarUrl).length} | ` +
      `without author: ${reviews.filter((r) => !r.author).length}`
  );
  console.log(`Normalization: OK (${reviews.length}/${result.resourceNames.length})`);
  console.log("Secrets printed: NO");
}

main().catch((error: unknown) => {
  // `ReviewsError` já é sanitizado; qualquer outro erro não tem a mensagem exibida.
  console.log(`FAILED: ${error instanceof ReviewsError ? error.message : "erro inesperado"}`);
  if (error instanceof ReviewsError && error.code === "invalid_grant") {
    console.log("Refresh Token expirado ou revogado: gere um novo e atualize o .env.local.");
  }
  process.exitCode = 1;
});
