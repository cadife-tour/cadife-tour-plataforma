import Link from "next/link";
import type { Locale } from "@/content/types";
import { destinationUiLabels } from "@/content/destinations/labels";
import { destinationPath, homePath } from "@/core/routing/destinations";
import { SITE_URL } from "@/shared/layout/rootMetadata";
import { Container } from "@/shared/ui/Container/Container";

export interface DestinationBreadcrumbProps {
  slug: string;
  locale: Locale;
  name: string;
}

/** Breadcrumb visual + BreadcrumbList em JSON-LD da landing de destino. */
export function DestinationBreadcrumb({ slug, locale, name }: DestinationBreadcrumbProps) {
  const labels = destinationUiLabels[locale];
  const canonical = destinationPath(slug, locale);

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

  const breadcrumbJson = JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        // Conteúdo estático e controlado pelo próprio site; nenhum dado de usuário.
        dangerouslySetInnerHTML={{ __html: breadcrumbJson }}
      />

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
    </>
  );
}
