import type { Locale } from "@/content/types";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { Reveal } from "@/shared/motion";

export interface InstitutionalIdentityProps {
  locale: Locale;
}

/**
 * Bloco institucional da seção Sobre Nós (Issue #39).
 *
 * Recebe o locale já resolvido pelo componente cliente da seção para não
 * criar uma nova boundary de cliente. A copy fica em `src/content`.
 */
export function InstitutionalIdentity({ locale }: InstitutionalIdentityProps) {
  const t = aboutInstitutionalCopy[locale] ?? aboutInstitutionalCopy.pt;

  return (
    <div>
      <Reveal variant="editorial" className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
          {t.eyebrow}
        </span>
        <h2
          id="about-institutional-heading"
          className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        >
          {t.title}
        </h2>
        <p className="mt-5 text-base leading-relaxed text-foreground-muted sm:text-lg">
          {t.history}
        </p>
      </Reveal>

      <div className="mt-12 grid gap-8 border-t border-border/60 pt-10 md:grid-cols-2 md:gap-12">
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
