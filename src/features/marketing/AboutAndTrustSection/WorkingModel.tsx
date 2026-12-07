import type { Locale } from "@/content/types";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { Reveal } from "@/shared/motion";

export interface WorkingModelProps {
  locale: Locale;
}

/** Atendimento B2C/B2B e independência comercial (multibandeiras/multiparceiros). */
export function WorkingModel({ locale }: WorkingModelProps) {
  const t = aboutInstitutionalCopy[locale];

  return (
    <section
      aria-labelledby="about-working-heading"
      className="mt-20 border-t border-border/60 pt-12"
    >
      <Reveal variant="editorial" className="max-w-3xl">
        <h2
          id="about-working-heading"
          className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          {t.workingTitle}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground-muted sm:text-base">
          {t.workingIntro}
        </p>
      </Reveal>

      <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-12">
        {[
          { title: t.b2cTitle, description: t.b2cDescription, items: t.b2cItems },
          { title: t.b2bTitle, description: t.b2bDescription, items: t.b2bItems },
        ].map(({ title, description, items }, index) => (
          <Reveal
            key={title}
            index={index}
            className="border-l-2 border-brand-primary pl-5 sm:pl-6"
          >
            <h3 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-foreground-muted sm:text-base">
              {description}
            </p>
            <ul className="mt-4 space-y-2">
              {items.map((item) => (
                <li key={item} className="flex gap-2 text-sm leading-relaxed text-foreground-muted">
                  <span aria-hidden="true" className="text-brand-gold">
                    •
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>

      <div className="mt-10 max-w-3xl border-t border-border/60 pt-6">
        <h3 className="font-heading text-lg font-bold tracking-tight text-foreground sm:text-xl">
          {t.independenceTitle}
        </h3>
        <div className="mt-3 space-y-3">
          {t.independence.map((paragraph, index) => (
            <p key={index} className="text-sm leading-relaxed text-foreground-muted sm:text-base">
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <p className="mt-8 font-heading text-lg font-semibold tracking-tight text-foreground-muted">
        {t.closing}
      </p>
    </section>
  );
}
