import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/shared/layout/rootMetadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    // Páginas internas/experimentais usam noindex no HTML; bloqueá-las aqui
    // impediria o crawler de ver a diretiva. O robots.txt só aponta o sitemap.
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
