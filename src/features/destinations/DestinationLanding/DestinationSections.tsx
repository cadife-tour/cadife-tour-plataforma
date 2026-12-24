import type { Locale } from "@/content/types";
import type { DestinationCopy } from "@/content/destinations/types";
import type { DestinationUiLabels } from "@/content/destinations/labels";
import { destinationLabel } from "@/content/destinationPages";
import { destinationPath } from "@/core/routing/destinations";
import { Container } from "@/shared/ui/Container/Container";
import { DestinationLink } from "@/features/destinations/DestinationLink";

/** Introdução editorial exclusiva do destino, em HTML puro. */
export function DestinationIntroSection({ copy }: { copy: DestinationCopy }) {
  return (
    <section
      aria-labelledby="destination-intro-title"
      className="border-b border-border py-16 lg:py-20"
    >
      <Container>
        <div className="max-w-3xl space-y-5">
          <span
            id="destination-intro-title"
            className="text-xs font-bold uppercase tracking-wider text-brand-accent-text"
          >
            {copy.eyebrow}
          </span>
          {copy.intro.map((paragraph) => (
            <p
              key={paragraph.slice(0, 24)}
              className="text-base leading-relaxed text-foreground-muted sm:text-lg"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Experiências exclusivas do destino. */
export function DestinationExperiencesSection({ copy }: { copy: DestinationCopy }) {
  return (
    <section
      id="experiencias"
      aria-labelledby="experiencias-title"
      className="scroll-mt-24 border-b border-border py-16 lg:py-20"
    >
      <Container>
        <h2
          id="experiencias-title"
          className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          {copy.experiences.title}
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {copy.experiences.items.map((item) => (
            <article
              key={item.title}
              className="h-full rounded-xl border border-border bg-surface p-6"
            >
              <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Contexto prático do destino (melhor época e perfil de viajante). */
export function DestinationPracticalSection({
  copy,
  labels,
}: {
  copy: DestinationCopy;
  labels: DestinationUiLabels;
}) {
  return (
    <section aria-label={labels.practicalEyebrow} className="border-b border-border py-16 lg:py-20">
      <Container>
        <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
          {labels.practicalEyebrow}
        </span>

        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-xl font-bold text-foreground">{copy.practical.bestTime.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
              {copy.practical.bestTime.description}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="text-xl font-bold text-foreground">
              {copy.practical.travelProfile.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
              {copy.practical.travelProfile.description}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

export interface RelatedDestinationEntry {
  slug: string;
  scene: string;
  name: string;
}

/** Malha de links internos do destino, usando o link compartilhado de destinos. */
export function RelatedDestinationsSection({
  locale,
  labels,
  destinations,
}: {
  locale: Locale;
  labels: DestinationUiLabels;
  destinations: ReadonlyArray<RelatedDestinationEntry>;
}) {
  if (destinations.length === 0) return null;

  return (
    <section
      id="destinos-relacionados"
      aria-labelledby="relacionados-title"
      className="scroll-mt-24 py-16 lg:py-20"
    >
      <Container>
        <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
          {labels.relatedEyebrow}
        </span>
        <h2
          id="relacionados-title"
          className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          {labels.relatedTitle}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground-muted">
          {labels.relatedDescription}
        </p>

        <ul className="mt-6 flex flex-wrap gap-3">
          {destinations.map((relatedPage) => (
            <li key={relatedPage.slug}>
              <DestinationLink href={destinationPath(relatedPage.slug, locale)} variant="pill">
                {relatedPage.slug === "rio-de-janeiro"
                  ? relatedPage.name
                  : destinationLabel(locale, relatedPage.scene, relatedPage.name)}
              </DestinationLink>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
