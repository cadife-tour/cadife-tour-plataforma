// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getLiveConfig, getReviewsMode } from "@/features/reviews/config.server";
import { clearAccessToken, getAccessToken } from "@/features/reviews/google-auth.server";
import { fetchGoogleReviews } from "@/features/reviews/google-reviews.server";
import { normalizePage, normalizeReview } from "@/features/reviews/normalize";
import { getPublicReviews, hasReviewsToLoad } from "@/features/reviews/provider.server";

// Todos os valores são sintéticos; nenhum teste acessa a rede.
const env = {
  NODE_ENV: "development",
  GOOGLE_REVIEWS_MODE: "live",
  GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED: "true",
  GOOGLE_CLIENT_ID: "fake-client",
  GOOGLE_CLIENT_SECRET: "fake-secret-value",
  GOOGLE_REFRESH_TOKEN: "fake-refresh-value",
  GOOGLE_BUSINESS_ACCOUNT_ID: "111",
  GOOGLE_BUSINESS_LOCATION_ID: "222",
};
const { credentials, profile } = getLiveConfig(env)!;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const token = (value = "fake-access", expiresIn = 3600) =>
  json({ access_token: value, expires_in: expiresIn });
const rawReview = (id: string, extra: Record<string, unknown> = {}) => ({
  name: `accounts/111/locations/222/reviews/${id}`,
  reviewId: id,
  starRating: "FIVE",
  reviewer: { displayName: "Autor Sintético" },
  createTime: "2026-01-01T00:00:00Z",
  comment: "texto sintético",
  ...extra,
});
const page = (ids: string[], nextPageToken?: string) =>
  json({
    reviews: ids.map((id) => rawReview(id)),
    averageRating: 4.5,
    totalReviewCount: 30,
    nextPageToken,
  });

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const queue = (...responses: Response[]) =>
  responses.forEach((response) => fetchMock.mockResolvedValueOnce(response));

beforeEach(() => {
  clearAccessToken();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

describe("modos de execução", () => {
  it("usa disabled por padrão e bloqueia mock em produção", () => {
    expect(getReviewsMode({})).toBe("disabled");
    expect(getReviewsMode({ GOOGLE_REVIEWS_MODE: "qualquer" })).toBe("disabled");
    expect(getReviewsMode({ GOOGLE_REVIEWS_MODE: "mock", NODE_ENV: "development" })).toBe("mock");
    expect(getReviewsMode({ GOOGLE_REVIEWS_MODE: "mock", NODE_ENV: "production" })).toBe(
      "disabled"
    );
  });

  it.each([
    ["disabled", { ...env, GOOGLE_REVIEWS_MODE: "disabled" }],
    ["mock em produção", { ...env, GOOGLE_REVIEWS_MODE: "mock", NODE_ENV: "production" }],
    ["exibição pública desligada", { ...env, GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED: "false" }],
    ["flag ambígua", { ...env, GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED: "1" }],
    ["sem credenciais", { ...env, GOOGLE_REFRESH_TOKEN: "" }],
    ["ID inválido", { ...env, GOOGLE_BUSINESS_LOCATION_ID: "222/../333" }],
  ])("%s: fallback sem nenhuma requisição", async (_name, scenario) => {
    expect(hasReviewsToLoad(scenario)).toBe(false);
    await expect(getPublicReviews(scenario)).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("mock entrega dados marcados como demo e simula vazio e erro", async () => {
    const mock = { NODE_ENV: "development", GOOGLE_REVIEWS_MODE: "mock" };
    await expect(getPublicReviews(mock)).resolves.toMatchObject({ source: "demo" });
    await expect(
      getPublicReviews({ ...mock, GOOGLE_REVIEWS_MOCK_SCENARIO: "empty" })
    ).resolves.toMatchObject({ totalCount: 0, reviews: [] });
    await expect(
      getPublicReviews({ ...mock, GOOGLE_REVIEWS_MOCK_SCENARIO: "error" })
    ).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("live autorizado entrega apenas campos normalizados", async () => {
    queue(token(), page(["a"]));
    const data = await getPublicReviews(env);
    expect(data).toEqual({
      status: "ready",
      source: "google",
      averageRating: 4.5,
      totalCount: 30,
      reviews: [
        {
          rating: 5,
          author: "Autor Sintético",
          avatarUrl: null,
          date: "2026-01-01T00:00:00Z",
          comment: "texto sintético",
        },
      ],
    });
    expect(JSON.stringify(data)).not.toMatch(/fake-|accounts\/|reviewId/);
  });
});

describe("OAuth", () => {
  it("envia o grant correto, reaproveita o token e deduplica renovações", async () => {
    queue(token());
    await Promise.all([getAccessToken(credentials), getAccessToken(credentials)]);
    await getAccessToken(credentials);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://oauth2.googleapis.com/token");
    expect(init).toMatchObject({ method: "POST", cache: "no-store" });
    expect(String(init?.body)).toContain("grant_type=refresh_token");
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it("renova token expirado", async () => {
    queue(token("um", 30), token("dois"));
    await expect(getAccessToken(credentials)).resolves.toBe("um");
    await expect(getAccessToken(credentials)).resolves.toBe("dois");
  });

  it.each([
    [json({ error: "invalid_grant" }, 400), "invalid_grant"],
    [json({ error: "invalid_client" }, 401), "oauth"],
    [new Response("<html>", { status: 500 }), "oauth"],
    [json({ expires_in: 10 }), "malformed"],
  ])("classifica falhas sem travar o próximo pedido", async (response, code) => {
    queue(response, token());
    await expect(getAccessToken(credentials)).rejects.toMatchObject({ code });
    await expect(getAccessToken(credentials)).resolves.toBe("fake-access");
  });

  it.each([
    ["TimeoutError", "timeout"],
    ["TypeError", "network"],
  ])("converte %s em erro sanitizado", async (name, code) => {
    fetchMock.mockRejectedValueOnce(Object.assign(new Error("fake-secret-value"), { name }));
    const error = await getAccessToken(credentials).catch((e: Error) => e);
    expect(error).toMatchObject({ code });
    expect((error as Error).message).not.toContain("fake-");
  });
});

describe("serviço de avaliações", () => {
  it("consulta o perfil configurado com Bearer e pagina com limite", async () => {
    queue(token(), page(["a"], "p2"), page(["b"], "p3"));
    const result = await fetchGoogleReviews(credentials, profile, { maxPages: 2 });
    expect(result).toMatchObject({ averageRating: 4.5, totalCount: 30, paginationFailed: false });
    expect(result.reviews).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1]![0]).toBe(
      "https://mybusiness.googleapis.com/v4/accounts/111/locations/222/reviews?pageSize=10&orderBy=updateTime+desc"
    );
    expect(fetchMock.mock.calls[1]![1]?.headers).toEqual({ Authorization: "Bearer fake-access" });
    expect(fetchMock.mock.calls[2]![0]).toContain("pageToken=p2");
  });

  it("mantém a primeira página quando a seguinte falha", async () => {
    queue(token(), page(["a"], "p2"), json({}, 500));
    const result = await fetchGoogleReviews(credentials, profile, { maxPages: 3 });
    expect(result).toMatchObject({ paginationFailed: true });
    expect(result.reviews).toHaveLength(1);
  });

  it("em 401 renova o token uma única vez", async () => {
    queue(token("velho"), json({}, 401), token("novo"), json({}, 401));
    await expect(fetchGoogleReviews(credentials, profile)).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it.each([400, 403, 404, 429, 500, 503])(
    "HTTP %i: sem retry, fallback e log limpo",
    async (status) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      queue(token(), json({ error: { message: "detalhe administrativo" } }, status));
      await expect(getPublicReviews(env)).resolves.toEqual({ status: "unavailable" });
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(warn.mock.calls).toEqual([[`google-reviews: http (HTTP ${status})`]]);
      warn.mockRestore();
    }
  );

  it("rejeita corpo que não é JSON", async () => {
    queue(token(), new Response("oops"));
    await expect(fetchGoogleReviews(credentials, profile)).rejects.toMatchObject({
      code: "malformed",
    });
  });
});

describe("normalização", () => {
  it("aceita perfil sem avaliações e campos opcionais ausentes", () => {
    expect(normalizePage({})).toEqual({ averageRating: null, totalCount: 0, reviews: [] });
    expect(normalizeReview({ starRating: "ONE", campoNovo: 1 })).toEqual({
      rating: 1,
      author: null,
      avatarUrl: null,
      date: null,
      comment: null,
    });
    expect(normalizeReview({ starRating: "STAR_RATING_UNSPECIFIED" })).toBeNull();
    expect(normalizeReview(null)).toBeNull();
  });

  it.each([
    { reviews: "x" },
    { totalReviewCount: 2 },
    { totalReviewCount: 2, averageRating: 9 },
    { reviews: [{}] },
    { error: {} },
  ])("rejeita resposta malformada %j", (body) => {
    expect(() => normalizePage(body)).toThrow("malformed");
  });

  it("filtra avatar de origem desconhecida, respeita anônimo e preserva o comentário", () => {
    const avatar = "https://lh3.googleusercontent.com/a/x";
    const comment = "(Translated by Google) Good\n\n(Original)\nBom";
    const base = (reviewer: object) => normalizeReview(rawReview("a", { reviewer, comment }));
    expect(base({ profilePhotoUrl: avatar })).toMatchObject({ avatarUrl: avatar, comment });
    expect(base({ profilePhotoUrl: "https://evil.example/a" })?.avatarUrl).toBeNull();
    expect(base({ displayName: "X", profilePhotoUrl: avatar, isAnonymous: true })).toMatchObject({
      author: null,
      avatarUrl: null,
    });
  });
});

describe("segurança", () => {
  it("nenhum Client Component importa módulo de servidor ou lê segredo", () => {
    const dir = "src/features/reviews";
    for (const file of readdirSync(dir)) {
      const source = readFileSync(`${dir}/${file}`, "utf8");
      if (!source.startsWith('"use client"')) continue;
      expect(source, file).not.toMatch(/\.server|GOOGLE_CLIENT|GOOGLE_REFRESH|process\.env/);
    }
    for (const file of readdirSync(dir).filter((name) => name.includes(".server."))) {
      expect(readFileSync(`${dir}/${file}`, "utf8")).toContain('import "server-only";');
    }
  });
});

describe("dev:mock", () => {
  it("força mock, mantém exibição pública desligada e preserva o resto do ambiente", async () => {
    const { mockEnv } = await import("../../tools/dev-mock.mjs");
    const env = mockEnv({
      NODE_ENV: "development",
      GOOGLE_REVIEWS_MODE: "live",
      GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED: "true",
      FOO: "1",
    });
    expect(env).toMatchObject({
      GOOGLE_REVIEWS_MODE: "mock",
      GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED: "false",
      FOO: "1",
    });
  });
});

describe("proteções da integração live", () => {
  it("consultas simultâneas compartilham uma única chamada e nada fica em cache", async () => {
    queue(token(), page(["a"]), page(["b"]));
    const [one, two] = await Promise.all([getPublicReviews(env), getPublicReviews(env)]);
    expect(one).toEqual(two);
    expect(fetchMock).toHaveBeenCalledTimes(2); // 1 OAuth + 1 reviews
    await getPublicReviews(env);
    expect(fetchMock).toHaveBeenCalledTimes(3); // nova consulta; token reaproveitado
  });

  it.each([429, 403, 404, 500])("HTTP %i vira fallback sem retry", async (status) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    queue(token(), json({}, status));
    await expect(getPublicReviews(env)).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });

  it("Refresh Token revogado vira fallback e não vaza segredos no log", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    queue(json({ error: "invalid_grant" }, 400));
    await expect(getPublicReviews(env)).resolves.toEqual({ status: "unavailable" });
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/fake-/);
    warn.mockRestore();
  });

  it("credenciais sintéticas não liberam exibição com a flag desligada", async () => {
    const off = { ...env, GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED: "false" };
    await expect(getPublicReviews(off)).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("mock lento responde com dados após o atraso, sem rede", async () => {
    vi.useFakeTimers();
    const pending = getPublicReviews({
      NODE_ENV: "development",
      GOOGLE_REVIEWS_MODE: "mock",
      GOOGLE_REVIEWS_MOCK_SCENARIO: "slow",
    });
    await vi.advanceTimersByTimeAsync(3000);
    await expect(pending).resolves.toMatchObject({ status: "ready", source: "demo" });
    expect(fetchMock).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});
