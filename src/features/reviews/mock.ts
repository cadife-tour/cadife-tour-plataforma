import type { ReviewsSummary } from "./types";

/** Dados SINTÉTICOS para desenvolvimento e testes. Nunca são avaliações de clientes. */
export const demoReviews: ReviewsSummary = {
  averageRating: 4.3,
  totalCount: 27,
  reviews: [
    {
      author: "Pessoa Fictícia A",
      avatarUrl: null,
      rating: 5,
      date: "2026-03-10T12:00:00Z",
      comment: "[Demonstração] Texto curto de exemplo para validar o layout do card.",
    },
    {
      author: "Pessoa Fictícia B",
      avatarUrl: null,
      rating: 4,
      date: "2026-02-02T12:00:00Z",
      comment: null,
    },
    {
      author: null,
      avatarUrl: null,
      rating: 3,
      date: "2026-01-15T12:00:00Z",
      comment: `[Demonstração] ${"Texto longo de exemplo para validar quebra de linha e altura. ".repeat(5)}`,
    },
    {
      author: "Pessoa Fictícia com Um Nome Bastante Comprido D",
      avatarUrl: null,
      rating: 1,
      date: null,
      comment: "[Demonstração] Exemplo de nota baixa.\n\nSegundo parágrafo.",
    },
    {
      author: "Pessoa Fictícia E",
      avatarUrl: null,
      rating: 5,
      date: "2025-12-20T12:00:00Z",
      comment: `[Demonstração] Palavra extensa sem espaços: ${"supercalifragilistico".repeat(6)}`,
    },
    {
      author: "Pessoa Fictícia F",
      avatarUrl: null,
      rating: 2,
      date: "2025-11-05T12:00:00Z",
      comment:
        "[Demonstração] Caracteres especiais: ção, ñ, ü, “aspas”, <tag>, &, 100% e € 1.234,56",
    },
  ],
};
