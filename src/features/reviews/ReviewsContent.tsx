"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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

function Stars({ rating, label }: { rating: number; label: string }) {
  const filled = Math.round(rating);
  return (
    <span role="img" aria-label={label} className="whitespace-nowrap text-brand-gold">
      {"★".repeat(filled)}
      {"☆".repeat(5 - filled)}
    </span>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const locale = useHydratedLocale();
  const t = reviewsLabels[locale];
  const author = review.author ?? t.anonymous;

  return (
    <article className="flex h-full flex-col gap-4 rounded-xl border border-border bg-surface-elevated p-6">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-dark text-sm font-bold text-foreground"
        >
          {author.charAt(0).toUpperCase()}
          {review.avatarUrl && (
            // <img> puro: o otimizador do next/image guardaria uma cópia da foto no servidor.
            <img
              src={review.avatarUrl}
              alt=""
              width={40}
              height={40}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </span>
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
      <p className="whitespace-pre-line break-words text-sm leading-relaxed text-foreground-muted">
        {review.comment ?? <em>{t.noComment}</em>}
      </p>
    </article>
  );
}

/** Carrossel com scroll-snap nativo: toque no mobile, botões no teclado, sem autoplay. */
function ReviewsCarousel({ reviews }: { reviews: Review[] }) {
  const locale = useHydratedLocale();
  const t = reviewsLabels[locale];
  const list = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const element = list.current;
    if (!element) return;

    const update = () => {
      const maxScroll = element.scrollWidth - element.clientWidth;
      // Sem overflow (ou sem layout, como no jsdom) não há como decidir: mantém os dois habilitados.
      if (maxScroll <= 0) {
        setEdges({ start: false, end: false });
        return;
      }
      setEdges({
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
  }, [reviews.length]);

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
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4"
      >
        {reviews.map((review, index) => (
          <li
            key={index}
            className="shrink-0 basis-full snap-start sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)]"
          >
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
      {reviews.length > 1 && (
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

export function ReviewsSkeleton() {
  const locale = useHydratedLocale();
  return (
    <div role="status">
      <span className="sr-only">{reviewsLabels[locale].loading}</span>
      <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {["", "hidden sm:block", "hidden lg:block"].map((visibility) => (
          <div
            key={visibility}
            className={`h-56 animate-pulse rounded-xl border border-border bg-surface-elevated motion-reduce:animate-none ${visibility}`}
          />
        ))}
      </div>
    </div>
  );
}

export function ReviewsContent({ data }: { data: ReviewsData }) {
  const locale = useHydratedLocale();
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
    <>
      {data.source === "demo" && (
        <p className="mb-4 rounded-md border border-dashed border-brand-gold p-3 text-sm font-semibold text-foreground">
          {t.demo}
        </p>
      )}
      {average !== null && (
        <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span aria-hidden="true" className="text-3xl font-extrabold text-foreground">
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
    </>
  );
}
