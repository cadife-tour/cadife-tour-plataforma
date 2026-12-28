import { institutionalInfo } from "@/content/data";
import { SITE_ORIGIN, absoluteUrl } from "@/shared/layout/rootMetadata";

const organizationId = absoluteUrl("/#organization");
const websiteId = absoluteUrl("/#website");

/**
 * JSON-LD global de entidade (TravelAgency + WebSite).
 *
 * Usa somente dados oficiais já centralizados em `institutionalInfo` (issue
 * #43). Não inclui `AggregateRating`/`Review`: as avaliações exibidas são de
 * terceiros (Google) e não geram rich result válido para a própria marca.
 */
export function buildSiteStructuredData() {
  const { cadastur, fiscalAddress, socialLinks, whatsapp } = institutionalInfo;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": organizationId,
        name: institutionalInfo.brandName,
        url: SITE_ORIGIN,
        logo: absoluteUrl("/assets/brand/cadife-logo-horizontal.webp"),
        image: absoluteUrl("/assets/og/default.jpg"),
        telephone: `+${whatsapp.raw}`,
        email: institutionalInfo.email,
        foundingDate: String(institutionalInfo.foundedYear),
        taxID: institutionalInfo.cnpj,
        identifier: {
          "@type": "PropertyValue",
          propertyID: "Cadastur",
          value: cadastur.number,
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: `${fiscalAddress.street}, ${fiscalAddress.number} — ${fiscalAddress.neighborhood}`,
          addressLocality: fiscalAddress.city,
          addressRegion: fiscalAddress.state,
          postalCode: fiscalAddress.postalCode,
          addressCountry: "BR",
        },
        sameAs: socialLinks.map((social) => social.url),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_ORIGIN,
        name: institutionalInfo.brandName,
        inLanguage: ["pt-BR", "en", "es"],
        publisher: { "@id": organizationId },
      },
    ],
  };
}

export function SiteStructuredData() {
  const jsonLd = JSON.stringify(buildSiteStructuredData()).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      // Conteúdo estático e controlado pelo próprio site; nenhum dado de usuário.
      dangerouslySetInnerHTML={{ __html: jsonLd }}
    />
  );
}
