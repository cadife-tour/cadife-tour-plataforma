/** Dados já normalizados: é tudo o que pode cruzar a fronteira servidor → navegador. */
export interface Review {
  author: string | null;
  avatarUrl: string | null;
  rating: 1 | 2 | 3 | 4 | 5;
  /** ISO 8601 */
  date: string | null;
  comment: string | null;
}

export interface ReviewsSummary {
  /** Média de todas as avaliações do perfil (null quando não há avaliações). */
  averageRating: number | null;
  /** Total de avaliações do perfil, independente de quantas foram recuperadas. */
  totalCount: number;
  reviews: Review[];
}

export type ReviewsData =
  { status: "unavailable" } | ({ status: "ready"; source: "google" | "demo" } & ReviewsSummary);
