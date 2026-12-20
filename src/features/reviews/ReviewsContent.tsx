"use client";

import React, { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/content/types";
import { useLocale } from "@/core/i18n/LocaleContext";
import { Button } from "@/shared/ui/Button/Button";
import { prefersReducedMotion } from "@/shared/motion";
import { intlLocale, reviewsLabels } from "./labels";
import type { Review, ReviewsData } from "./types";

/**
 * O limite de Suspense pode hidratar depois de o idioma salvo já ter sido aplicado. A primeira
 * renderização repete o idioma do servidor (pt) para não causar erro de hidratação.
 */
function useHydratedLocale() {
  const { locale } = useLocale();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated ? locale : "pt";
}

/**
 * Em rotas com idioma explícito (landings `/en` e `/es`), o idioma da rota é
 * autoridade também no HTML do servidor. Na home, sem locale explícito, mantém
 * a proteção de hidratação acima.
 */
const ReviewsLocaleContext = createContext<Locale | null>(null);

function useReviewsLocale(): Locale {
  const fixedLocale = useContext(ReviewsLocaleContext);
  const hydratedLocale = useHydratedLocale();
  return fixedLocale ?? hydratedLocale;
}

function Stars({ rating, label }: { rating: number; label: string }) {
  const filled = Math.round(rating);
  return (
    <span role="img" aria-label={label} className="whitespace-nowrap text-brand-gold">
      {"★".repeat(filled)}
      {"☆".repeat(5 - filled)}
    </span>
  );
}

/**
 * Comentário limitado a 6 linhas, com o texto integral sempre no DOM e expansão por card.
 * O conteúdo recebido do Google não é cortado nem alterado: o limite é só visual.
 */
function ReviewComment({ comment, author }: { comment: string | null; author: string }) {
  const t = reviewsLabels[useReviewsLocale()];
  const id = useId();
  const text = useRef<HTMLParagraphElement>(null);
  const [clamped, setClamped] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const element = text.current;
    // Expandido não há o que medir; o botão permanece para recolher.
    if (!element || expanded) return;
    const update = () => setClamped(element.scrollHeight > element.clientHeight + 1);
    update();
    // A troca da fonte muda a quebra de linha sem mudar o tamanho da caixa.
    document.fonts?.ready.then(update);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(element);
    return () => observer?.disconnect();
  }, [expanded]);

  const action = expanded ? t.readLess : t.readMore;

  return (
    <div>
      <p
        id={id}
        ref={text}
        className={`min-h-[6lh] whitespace-pre-line break-words text-sm leading-relaxed text-foreground-muted ${expanded ? "" : "line-clamp-6"}`}
      >
        {comment ?? <em>{t.noComment}</em>}
      </p>
      {/* Altura reservada para os cards ficarem iguais com ou sem o botão. */}
      <div className="min-h-11">
        {clamped && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={id}
            aria-label={`${action}: ${t.reviewBy(author)}`}
            onClick={() => setExpanded((value) => !value)}
            className="min-h-11 rounded text-sm font-semibold text-brand-accent-text underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
          >
            {action}
          </button>
        )}
      </div>
    </div>
  );
}

/** A inicial fica por baixo: sem foto, ou com a foto falhando, é ela que aparece. */
function ReviewAvatar({ url, initial }: { url: string | null; initial: string }) {
  // A imagem só entra após a hidratação, para o `onError` nunca ser perdido.
  const [mounted, setMounted] = useState(false);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  useEffect(() => setMounted(true), []);

  return (
    <span
      aria-hidden="true"
      className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-dark text-sm font-bold text-foreground"
    >
      {initial}
      {mounted && url && url !== failedUrl && (
        // <img> puro: o otimizador do next/image guardaria uma cópia da foto no servidor.
        <img
          src={url}
          alt=""
          width={40}
          height={40}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(url)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </span>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const locale = useReviewsLocale();
  const t = reviewsLabels[locale];
  const author = review.author ?? t.anonymous;

  return (
    <article className="flex h-full flex-col gap-4 rounded-xl border border-border bg-surface-elevated p-6">
      <div className="flex items-center gap-3">
        <ReviewAvatar url={review.avatarUrl} initial={author.charAt(0).toUpperCase()} />
        <div className="min-w-0">
          <p className="break-words text-sm font-semibold text-foreground">{author}</p>
          {review.date && (
            <time dateTime={review.date} className="text-xs text-foreground-muted">
              {new Intl.DateTimeFormat(intlLocale[locale], {
                dateStyle: "medium",
                timeZone: "UTC",
              }).format(new Date(review.date))}
            </time>
          )}
        </div>
      </div>
      <Stars rating={review.rating} label={t.stars(String(review.rating))} />
      <ReviewComment comment={review.comment} author={author} />
    </article>
  );
}

/** Carrossel com scroll-snap nativo: toque no mobile, botões no teclado, sem autoplay. */
function ReviewsCarousel({ reviews }: { reviews: Review[] }) {
  const locale = useReviewsLocale();
  const t = reviewsLabels[locale];
  const list = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ overflow: false, start: true, end: false });

  useEffect(() => {
    const element = list.current;
    if (!element) return;

    const update = () => {
      const maxScroll = element.scrollWidth - element.clientWidth;
      setEdges({
        // 1px de folga para arredondamento de subpixel.
        overflow: maxScroll > 1,
        start: element.scrollLeft <= 1,
        end: element.scrollLeft >= maxScroll - 1,
      });
    };

    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(element);
    return () => {
      element.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [reviews.length, locale]);

  const scroll = (direction: 1 | -1) =>
    list.current?.scrollBy({
      left: direction * list.current.clientWidth,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });

  return (
    <>
      <ul
        ref={list}
        aria-label={t.listLabel}
        // Região rolável precisa ser alcançável por teclado (Safari não a foca sozinho), e só
        // quando há o que rolar. A regra de lint não prevê contêiner rolável.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={edges.overflow ? 0 : undefined}
        // Recolhidos têm a mesma altura; com um expandido, os demais não esticam junto.
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus has-[[aria-expanded=true]]:items-start"
      >
        {reviews.map((review, index) => (
          <li
            key={index}
            className="min-w-0 shrink-0 basis-full snap-start sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)]"
          >
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
      {edges.overflow && (
        <div className="mt-2 flex justify-end gap-2">
          <Button
            variant="outline"
            aria-label={t.previous}
            onClick={() => scroll(-1)}
            disabled={edges.start}
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </Button>
          <Button
            variant="outline"
            aria-label={t.next}
            onClick={() => scroll(1)}
            disabled={edges.end}
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </Button>
        </div>
      )}
    </>
  );
}

export function ReviewsSkeleton({ locale: explicitLocale }: { locale?: Locale } = {}) {
  const hydratedLocale = useHydratedLocale();
  const locale = explicitLocale ?? hydratedLocale;
  const t = reviewsLabels[locale];
  return (
    <>
      {/* Sem JavaScript o conteúdo em streaming nunca substitui o esqueleto. */}
      <noscript>
        <style>{"[data-reviews-skeleton]{display:none}"}</style>
        <p className="text-sm text-foreground-muted">{t.unavailable}</p>
      </noscript>
      <div role="status" data-reviews-skeleton>
        <span className="sr-only">{t.loading}</span>
        <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {["", "hidden sm:block", "hidden lg:block"].map((visibility) => (
            <div
              key={visibility}
              className={`h-56 animate-pulse rounded-xl border border-border bg-surface-elevated motion-reduce:animate-none ${visibility}`}
            />
          ))}
        </div>
      </div>
    </>
  );
}

export function ReviewsContent({
  data,
  locale: explicitLocale,
}: {
  data: ReviewsData;
  /** Idioma da rota; quando ausente, segue o seletor global com proteção de hidratação. */
  locale?: Locale;
}) {
  const hydratedLocale = useHydratedLocale();
  const locale = explicitLocale ?? hydratedLocale;
  const t = reviewsLabels[locale];

  if (data.status === "unavailable") {
    return <p className="text-sm text-foreground-muted">{t.unavailable}</p>;
  }

  const average =
    data.averageRating === null
      ? null
      : new Intl.NumberFormat(intlLocale[locale], {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        }).format(data.averageRating);

  return (
    <ReviewsLocaleContext.Provider value={explicitLocale ?? null}>
      {data.source === "demo" && (
        <p className="mb-4 rounded-md border border-dashed border-brand-gold p-3 text-sm font-semibold text-foreground">
          {t.demo}
        </p>
      )}
      {average !== null && (
        <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span aria-hidden="true" className="text-3xl font-bold text-foreground">
            {average}
          </span>
          <Stars rating={data.averageRating!} label={t.stars(average)} />
          <span className="text-sm text-foreground-muted">
            {t.count(
              new Intl.NumberFormat(intlLocale[locale]).format(data.totalCount),
              data.totalCount === 1
            )}
            {data.source === "google" && ` · ${t.sourceGoogle}`}
          </span>
        </p>
      )}
      {data.reviews.length > 0 ? (
        <ReviewsCarousel reviews={data.reviews} />
      ) : (
        <p className="text-sm text-foreground-muted">{t.empty}</p>
      )}
    </ReviewsLocaleContext.Provider>
  );
}
