import type { Locale } from "@/content/types";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { Reveal } from "@/shared/motion";

export interface InstitutionalValuesProps {
  locale: Locale;
}

/** Valores institucionais, separados dos diferenciais comerciais da Issue #37. */
export function InstitutionalValues({ locale }: InstitutionalValuesProps) {
  const t = aboutInstitutionalCopy[locale];

  return (
    <section
      aria-labelledby="about-values-heading"
      className="mt-20 border-t border-border/60 pt-12"
    >
      <Reveal variant="editorial" className="max-w-3xl">
        <h2
          id="about-values-heading"
          className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          {t.valuesTitle}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground-muted sm:text-base">
          {t.valuesIntro}
        </p>
      </Reveal>

      <ul aria-label={t.valuesTitle} className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
        {t.values.map((value, index) => (
          <li key={value.title} className="border-t border-border/60 pt-4">
            <Reveal index={index}>
              <h3 className="font-heading text-base font-bold tracking-tight text-foreground sm:text-lg">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                {value.description}
              </p>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
