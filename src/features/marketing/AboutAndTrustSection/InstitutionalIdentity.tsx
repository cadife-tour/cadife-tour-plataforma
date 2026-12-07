import type { Locale } from "@/content/types";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { Reveal } from "@/shared/motion";

export interface InstitutionalIdentityProps {
  locale: Locale;
}

/**
 * Bloco institucional da seção Sobre Nós (Issue #39).
 *
 * Recebe o locale já resolvido pelo componente cliente da seção para não criar
 * uma nova boundary de cliente. A copy fica em `src/content`.
 */
export function InstitutionalIdentity({ locale }: InstitutionalIdentityProps) {
  const t = aboutInstitutionalCopy[locale];

  return (
    <div>
      <Reveal variant="editorial" className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
          {t.eyebrow}
        </span>
        <h2
          id="about-institutional-heading"
          className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
        >
          {t.title}
        </h2>
        <div className="mt-5 space-y-4">
          {t.intro.map((paragraph, index) => (
            <p key={index} className="text-base leading-relaxed text-foreground-muted sm:text-lg">
              {paragraph}
            </p>
          ))}
        </div>
      </Reveal>

      <div className="mt-14">
        <Reveal variant="editorial" className="max-w-3xl">
          <h3 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t.historyTitle}
          </h3>
          <div className="mt-4 space-y-4">
            {t.history.map((paragraph, index) => (
              <p key={index} className="text-sm leading-relaxed text-foreground-muted sm:text-base">
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>

        <ol aria-label={t.historyTitle} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.timeline.map((item, index) => (
            <li
              key={`${item.title}-${index}`}
              className="relative border-l-2 border-brand-primary/60 pl-4 sm:border-l-0 sm:border-t-2 sm:pl-0 sm:pt-5"
            >
              <Reveal index={index}>
                {item.year ? (
                  <span className="block text-xs font-bold uppercase tracking-wider text-brand-gold">
                    {item.year}
                  </span>
                ) : (
                  <span aria-hidden="true" className="block h-4" />
                )}
                <h4 className="mt-2 font-heading text-base font-bold tracking-tight text-foreground sm:text-lg">
                  {item.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                  {item.description}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-14 border-t border-border/60 pt-10">
        <Reveal variant="editorial" className="max-w-3xl">
          <h3 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t.nameTitle}
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-foreground-muted sm:text-base">
            {t.nameIntro}
          </p>
        </Reveal>

        <div
          className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-5"
          aria-hidden="true"
          data-testid="institutional-name-composition"
        >
          {t.nameParts.map((part, index) => (
            <div key={part.token} className="flex items-end gap-3">
              <div className="border-b-2 border-brand-primary/60 pb-2">
                <span className="block font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {part.token}
                </span>
                <span className="mt-1 block max-w-[12rem] text-xs font-semibold uppercase tracking-wider text-brand-gold">
                  {part.label}
                </span>
              </div>
              {index < t.nameParts.length - 1 ? (
                <span className="pb-4 font-heading text-xl text-foreground-subtle">+</span>
              ) : null}
            </div>
          ))}
        </div>
        <p className="sr-only">
          {t.nameParts.map((part) => `${part.token}: ${part.label}`).join(". ")}
        </p>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-foreground-muted sm:text-base">
          {t.nameSummary}
        </p>
      </div>

      <div className="mt-14 grid gap-8 border-t border-border/60 pt-10 md:grid-cols-2 md:gap-12">
        {[
          { title: t.missionLabel, body: t.mission },
          { title: t.visionLabel, body: t.vision },
        ].map(({ title, body }, index) => (
          <Reveal
            key={title}
            index={index}
            className="border-l-2 border-brand-primary pl-5 sm:pl-6"
          >
            <h3 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-foreground-muted sm:text-base">
              {body}
            </p>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
