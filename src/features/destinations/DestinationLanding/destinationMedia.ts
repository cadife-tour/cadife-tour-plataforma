import { ASSET_MANIFEST } from "@/features/travel-experience/assets/assetManifest";

const fallbackOgImage = "/assets/og/default.jpg";

/** Dimensões dos derivados OG 1200×630 gerados a partir dos stills oficiais da Hero. */
export const DESTINATION_SOCIAL_IMAGE_WIDTH = 1200;
export const DESTINATION_SOCIAL_IMAGE_HEIGHT = 630;

/**
 * Imagem social (Open Graph/Twitter) do destino.
 *
 * O arquivo JPEG 1200×630 é derivado do still oficial da cena para atender ao
 * recorte 1.91:1 e ser aceito por WhatsApp, LinkedIn, Facebook e X sem depender
 * de WebP. A landing continua usando o still original via `next/image`; aqui o
 * metadado aponta para o derivado já publicado, evitando imagem quebrada
 * quando o vídeo do destino ainda não foi produzido.
 */
export function destinationStillImage(scene: string): string {
  const scenes = Object.keys(ASSET_MANIFEST.destinations);
  return scenes.includes(scene) ? `/assets/og/${scene}.jpg` : fallbackOgImage;
}
