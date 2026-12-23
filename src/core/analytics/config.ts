export type AnalyticsProvider = "umami";

export interface AnalyticsConfig {
  provider: AnalyticsProvider;
  scriptUrl: string;
  hostUrl: string;
  websiteId: string;
  domains?: string[];
}

type Env = Record<string, string | undefined>;

function parseUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url;
  } catch {
    return null;
  }
}

function readAnalyticsEnv(): Env {
  return {
    NEXT_PUBLIC_ANALYTICS_PROVIDER: process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER,
    NEXT_PUBLIC_UMAMI_WEBSITE_ID: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
    NEXT_PUBLIC_UMAMI_SCRIPT_URL: process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL,
    NEXT_PUBLIC_UMAMI_HOST_URL: process.env.NEXT_PUBLIC_UMAMI_HOST_URL,
    NEXT_PUBLIC_UMAMI_DOMAINS: process.env.NEXT_PUBLIC_UMAMI_DOMAINS,
  };
}

/**
 * Configuração pública do provedor de analytics (Issue #44).
 *
 * Sem `NEXT_PUBLIC_ANALYTICS_PROVIDER=umami` e website ID válido, o analytics
 * fica desligado. Nenhum token administrativo/MCP entra aqui.
 */
export function getAnalyticsConfig(env: Env = readAnalyticsEnv()): AnalyticsConfig | null {
  const provider = env.NEXT_PUBLIC_ANALYTICS_PROVIDER?.trim().toLowerCase();
  if (provider !== "umami") return null;

  const websiteId = env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim();
  if (!websiteId) return null;

  const rawScriptUrl =
    env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim() || "https://cloud.umami.is/script.js";
  const script = parseUrl(rawScriptUrl);
  if (!script) return null;

  const rawHostUrl = env.NEXT_PUBLIC_UMAMI_HOST_URL?.trim();
  const host = rawHostUrl ? parseUrl(rawHostUrl) : script;
  if (!host) return null;

  const domains = env.NEXT_PUBLIC_UMAMI_DOMAINS?.split(",")
    .map((domain) => domain.trim())
    .filter(Boolean);

  return {
    provider: "umami",
    scriptUrl: script.href,
    hostUrl: host.origin,
    websiteId,
    ...(domains && domains.length > 0 ? { domains } : {}),
  };
}
