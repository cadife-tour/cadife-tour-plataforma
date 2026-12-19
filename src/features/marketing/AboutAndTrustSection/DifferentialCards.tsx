"use client";

import React, { useEffect, useRef } from "react";
import { agencyValues } from "@/content/data";
import type { Locale } from "@/content/types";
import { useLocale } from "@/core/i18n/LocaleContext";
import styles from "./DifferentialCards.module.css";

const listLabels = {
  pt: "Diferenciais da CADIFE Tour",
  en: "CADIFE Tour advantages",
  es: "Ventajas de CADIFE Tour",
};

export interface DifferentialCardsProps {
  /** Idioma da rota, quando o componente é usado fora do provider da home. */
  locale?: Locale;
  /** Dispensa o palco sticky e mantém a leitura estática em grade compacta. */
  compact?: boolean;
}

/**
 * Cards de diferenciais da CADIFE Tour (Issue #37).
 *
 * A lista nasce estática (SSR e falha de hidratação). O palco sticky só é
 * ativado depois que o JS confirma desktop + altura suficiente + ausência de
 * `prefers-reduced-motion`. O JS apenas calcula o progresso do scroll e atualiza
 * `--offset`; não há GSAP, pin de ScrollTrigger ou sequestro de scroll.
 */
export const DifferentialCards: React.FC<DifferentialCardsProps> = ({
  locale: explicitLocale,
  compact = false,
}) => {
  const { locale: contextLocale } = useLocale();
  const locale = explicitLocale ?? contextLocale;
  const listLabel = listLabels[locale] || listLabels.pt;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || compact) return;

    const media = window.matchMedia(
      "(min-width: 1024px) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)"
    );
    const slots = Array.from(stage.querySelectorAll<HTMLElement>("[data-differential-slot]"));

    let frame = 0;

    const clearOffsets = () => {
      for (const slot of slots) {
        slot.style.removeProperty("--offset");
        slot.style.removeProperty("--stack");
      }
    };

    const syncMode = () => {
      if (media.matches) {
        track.dataset.enhanced = "true";
        return;
      }

      delete track.dataset.enhanced;
      clearOffsets();
    };

    const update = () => {
      frame = 0;

      if (!media.matches) return;

      const stickyTop = Number.parseFloat(getComputedStyle(stage).top) || 0;
      const scrollable = track.offsetHeight - stage.offsetHeight - stickyTop;
      if (scrollable <= 0) return;

      const progress = Math.min(
        1,
        Math.max(0, (stickyTop - track.getBoundingClientRect().top) / scrollable)
      );

      const transitionVh = 70;
      const holdVh = 20;
      const totalVh = transitionVh * (slots.length - 1) + holdVh;
      const activeFraction = (transitionVh * (slots.length - 1)) / totalVh;
      const position = Math.min(1, progress / activeFraction) * (slots.length - 1);

      slots.forEach((slot, index) => {
        slot.style.setProperty("--offset", String(Math.max(0, index - position)));
        slot.style.setProperty("--stack", String(Math.max(0, position - index)));
      });
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const handleMediaChange = () => {
      syncMode();
      update();
    };

    syncMode();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    media.addEventListener?.("change", handleMediaChange);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      media.removeEventListener?.("change", handleMediaChange);
      if (frame) window.cancelAnimationFrame(frame);
      delete track.dataset.enhanced;
      clearOffsets();
    };
  }, [compact]);

  return (
    <div
      ref={trackRef}
      className={styles.track}
      data-compact={compact ? "true" : undefined}
      style={{ "--cards": agencyValues.length } as React.CSSProperties}
    >
      <ul ref={stageRef} aria-label={listLabel} className={styles.stage}>
        {agencyValues.map((value, index) => {
          const title = value.title[locale] || value.title.pt;
          const description = value.description[locale] || value.description.pt;

          return (
            <li
              key={value.title.pt}
              data-differential-slot
              className={styles.cardSlot}
              style={{ "--i": index, zIndex: 10 + index } as React.CSSProperties}
            >
              <article className="relative overflow-hidden rounded-2xl border border-border bg-surface p-7 shadow-sm transition-colors duration-micro ease-standard hover:border-brand-primary/50 motion-reduce:transition-none sm:p-8">
                <div className="flex items-center gap-4" aria-hidden="true">
                  <span className="font-heading text-3xl font-bold leading-none text-brand-primary/30 sm:text-4xl">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="h-px flex-1 bg-gradient-to-r from-brand-primary/60 to-transparent" />
                </div>

                <h3 className="mt-5 font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {title}
                </h3>
                <p className="mt-3 max-w-prose text-sm leading-relaxed text-foreground-muted sm:text-base">
                  {description}
                </p>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
