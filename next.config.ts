import type { NextConfig } from "next";
import { destinationPages } from "./src/content/destinationPages";

/**
 * Aliases de raiz que circularam na proposta original (`/chile` em vez de
 * `/destinos/chile`) redirecionam para a convenção aprovada no ADR 0003, para
 * que nenhuma URL duplicada concorra pelo mesmo conteúdo.
 *
 * `brasil` é alias de país: a landing publicada é a do Rio de Janeiro, com slug
 * próprio (`/destinos/rio-de-janeiro`).
 */
const legacyCountryAliases: Record<string, string> = {
  brasil: "rio-de-janeiro",
};

const aliasSources = [
  ...destinationPages.map(({ slug }) => slug),
  ...Object.keys(legacyCountryAliases),
];

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return aliasSources.map((alias) => ({
      source: `/${alias}`,
      destination: `/destinos/${legacyCountryAliases[alias] ?? alias}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
