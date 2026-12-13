import type { NextConfig } from "next";
import { destinationPages } from "./src/content/destinationPages";

/**
 * Aliases de raiz que já circularam na proposta original (`/chile` em vez de
 * `/destinos/chile`) redirecionam para a convenção aprovada no ADR 0003, para
 * que nenhuma URL duplicada concorra pelo mesmo conteúdo.
 *
 * `brasil` não entra: a landing publicada é a do Rio de Janeiro.
 */
const destinationAliases = destinationPages
  .map(({ slug }) => slug)
  .filter((slug) => slug !== "rio-de-janeiro");

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return destinationAliases.map((slug) => ({
      source: `/${slug}`,
      destination: `/destinos/${slug}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
