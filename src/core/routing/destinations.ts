import type { Locale } from "@/content/types";

/**
 * Convenção única de URLs das landings de destino (ADR 0003 / issue #49).
 *
 * - PT é o idioma padrão e ocupa a raiz: `/destinos/<slug>`
 * - EN e ES são prefixados: `/en/destinos/<slug>` e `/es/destinos/<slug>`
 *
 * Slugs são neutros e não mudam por idioma, para que a URL não vire conteúdo
 * duplicado e para que nenhum link publicado precise de migração.
 */
export const DEFAULT_LOCALE: Locale = "pt";

/** Idiomas publicados sob prefixo de rota. */
export const PREFIXED_LOCALES = ["en", "es"] as const satisfies readonly Locale[];

export const DESTINATIONS_SEGMENT = "destinos";

export function isPrefixedLocale(value: string): value is (typeof PREFIXED_LOCALES)[number] {
  return (PREFIXED_LOCALES as readonly string[]).includes(value);
}

/** Caminho da landing de destino no idioma informado. */
export function destinationPath(slug: string, locale: Locale = DEFAULT_LOCALE): string {
  const base = `/${DESTINATIONS_SEGMENT}/${slug}`;
  return locale === DEFAULT_LOCALE ? base : `/${locale}${base}`;
}

/** Variantes de idioma prontas para `alternates.languages` do Next. */
export function destinationAlternates(slug: string): Record<string, string> {
  return {
    "pt-BR": destinationPath(slug, "pt"),
    en: destinationPath(slug, "en"),
    es: destinationPath(slug, "es"),
    "x-default": destinationPath(slug, "pt"),
  };
}

/**
 * Idioma implícito na rota. Rota de idioma prefixado vence a preferência salva,
 * porque o HTML servido já está nesse idioma.
 */
export function localeFromPathname(pathname: string): Locale {
  const path = pathname.split("?")[0]?.split("#")[0] ?? "/";
  const [, first] = path.split("/");
  return first && isPrefixedLocale(first) ? first : DEFAULT_LOCALE;
}

/**
 * Slug da landing presente na rota, se houver. Usado para trocar de idioma
 * levando o visitante à variante correspondente em vez de só trocar o texto.
 */
export function destinationSlugFromPath(pathname: string): string | null {
  const path = pathname.split("?")[0]?.split("#")[0] ?? "/";
  const match = path.match(/^\/(?:(?:en|es)\/)?destinos\/([^/]+)\/?$/);
  return match?.[1] ?? null;
}

/**
 * Idioma fixado pela rota de destino, ou `null` quando a rota não é landing.
 *
 * Numa landing o idioma do HTML é o da URL: preferência salva não pode trocar o
 * corpo da página sem trocar o endereço.
 */
export function destinationLocaleFromPath(pathname: string): Locale | null {
  return destinationSlugFromPath(pathname) ? localeFromPathname(pathname) : null;
}

/**
 * Base do breadcrumb. A homepage ainda é uma URL única com troca de idioma no
 * cliente, então não existe `/en` ou `/es`: localizar a home por rota é
 * follow-up registrado no ADR 0003.
 */
export function homePath(): string {
  return "/";
}
