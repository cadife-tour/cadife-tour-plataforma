import Link from "next/link";
import { notFound } from "next/navigation";
import type { Locale } from "@/content/types";
import { destinationPages, destinationLabel } from "@/content/destinationPages";
import { getDestinationLanding, getRelatedDestinations } from "@/content/destinations";
import { destinationUiLabels } from "@/content/destinations/labels";
import { destinationPath, homePath } from "@/core/routing/destinations";
import { SITE_URL } from "@/shared/layout/rootMetadata";
import { Container } from "@/shared/ui/Container/Container";
import { WhatsAppCta } from "@/shared/ui/WhatsAppCta";
import { TravelExperience } from "@/features/travel-experience/TravelExperience";
import { DestinationTrustSection } from "./DestinationTrustSection";

interface DestinationLandingProps {
  slug: string;
  locale: Locale;
}

/**
 * Template único das landings de destino (issue #48 / #50).
 *
 * A Hero continua sendo o componente configurável da jornada; abaixo dela todo
 * o conteúdo relevante é renderizado no servidor em HTML, sem depender de
 * canvas, vídeo ou JavaScript para ser indexável.
 */
export function DestinationLanding({ slug, locale }: DestinationLandingProps) {
  const page = destinationPages.find((candidate) => candidate.slug === slug);
  const landing = getDestinationLanding(slug);
  const copy = landing?.copy[locale];

  if (!page || !landing || !copy) notFound();

  const labels = destinationUiLabels[locale];
  const name =
    slug === "rio-de-janeiro" ? page.name : destinationLabel(locale, page.scene, page.name);
  const canonical = destinationPath(slug, locale);
  const related = getRelatedDestinations(slug);

  const heroIntroTitle: Record<Locale, string> = {
    pt: landing.copy.pt.h1,
    en: landing.copy.en.h1,
    es: landing.copy.es.h1,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: labels.home,
        item: new URL(homePath(), SITE_URL).href,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: labels.destinations,
        item: new URL("/#destinos", SITE_URL).href,
      },
      {
        "@type": "ListItem",
        position: 3,
        name,
        item: new URL(canonical, SITE_URL).href,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Conteúdo estático e controlado pelo próprio site; nenhum dado de usuário.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <TravelExperience mode="single" targetDestination={page.scene} introTitle={heroIntroTitle} />

      <div className="border-b border-border bg-surface/40">
        <Container>
          <nav aria-label={labels.breadcrumbAria} className="py-4">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-foreground-muted">
              <li>
                <Link href={homePath()} className="underline-offset-4 hover:underline">
                  {labels.home}
                </Link>
              </li>
              <li aria-hidden="true" className="text-foreground-subtle">
                /
              </li>
              <li>
                <Link href="/#destinos" className="underline-offset-4 hover:underline">
                  {labels.destinations}
                </Link>
              </li>
              <li aria-hidden="true" className="text-foreground-subtle">
                /
              </li>
              <li aria-current="page" className="font-semibold text-foreground">
                {name}
              </li>
            </ol>
          </nav>
        </Container>
      </div>

      <section className="border-b border-border py-16 lg:py-20">
        <Container>
          <div className="max-w-3xl space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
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

      <section
        aria-label={labels.practicalEyebrow}
        className="border-b border-border py-16 lg:py-20"
      >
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

      <DestinationTrustSection locale={locale} />

      <section
        id="duvidas"
        aria-labelledby="duvidas-title"
        className="scroll-mt-24 border-b border-border py-16 lg:py-20"
      >
        <Container>
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
              {labels.faqEyebrow}
            </span>
            <h2
              id="duvidas-title"
              className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              {copy.faq.title}
            </h2>
          </div>

          <div className="mt-8 max-w-3xl space-y-4">
            {copy.faq.items.map((item) => (
              <details
                key={item.question}
                className="group rounded-xl border border-border bg-surface p-5 open:bg-surface-elevated"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between rounded p-1 text-base font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="ml-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-brand-accent-text"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-4 border-t border-border/50 pt-3 text-sm leading-relaxed text-foreground-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="cta-destino" className="border-b border-border py-16 lg:py-20">
        <Container>
          <div className="rounded-xl border border-border bg-surface p-8 md:p-10">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-accent-text">
              {labels.ctaEyebrow}
            </span>
            <h2
              id="cta-destino"
              className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              {copy.cta.title}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground-muted">
              {copy.cta.description}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <WhatsAppCta
                destination={slug}
                destinationTitle={name}
                context="destination"
                source="destination_landing"
                locale={locale}
                size="lg"
              >
                {copy.cta.label}
              </WhatsAppCta>
              <p className="text-xs text-foreground-subtle">{labels.contactNote}</p>
            </div>
          </div>
        </Container>
      </section>

      {related.length > 0 && (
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
              {related.map((relatedPage) => (
                <li key={relatedPage.slug}>
                  <Link
                    href={destinationPath(relatedPage.slug, locale)}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors duration-micro ease-standard hover:border-brand-accent hover:bg-surface-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none"
                  >
                    {relatedPage.slug === "rio-de-janeiro"
                      ? relatedPage.name
                      : destinationLabel(locale, relatedPage.scene, relatedPage.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
