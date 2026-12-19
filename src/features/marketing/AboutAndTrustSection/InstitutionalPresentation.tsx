import type { Locale } from "@/content/types";
import { aboutInstitutionalCopy } from "@/content/aboutInstitutional";
import { Reveal } from "@/shared/motion";

export interface InstitutionalPresentationProps {
  locale: Locale;
  /** Permite reutilizar o bloco em outra seção sem repetir o id da home. */
  headingId?: string;
}

/**
 * Apresentação institucional (Issue #39) reutilizável.
 *
 * Na home faz parte de `InstitutionalIdentity`; nas landings de destino entra na
 * composição compacta de confiança, sem história, linha do tempo, valores ou
 * modelo de trabalho completos.
 */
export function InstitutionalPresentation({
  locale,
  headingId = "about-institutional-heading",
}: InstitutionalPresentationProps) {
  const t = aboutInstitutionalCopy[locale];

  return (
    <Reveal variant="editorial" className="max-w-3xl">
      <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
        {t.eyebrow}
      </span>
      <h2
        id={headingId}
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
  );
}
