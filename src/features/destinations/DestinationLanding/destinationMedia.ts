import { ASSET_MANIFEST } from "@/features/travel-experience/assets/assetManifest";

const fallbackStill = ASSET_MANIFEST.destinations.chile.stillImage;

/**
 * Still do destino usado no Open Graph e nos cards sociais.
 *
 * A landing não carrega mídia própria no HTML: o metadado aponta para o asset
 * de prévia já publicado pela Hero, evitando imagem quebrada quando o vídeo
 * ainda não foi produzido.
 */
export function destinationStillImage(scene: string): string {
  const destinations = ASSET_MANIFEST.destinations as Record<
    string,
    { stillImage: string } | undefined
  >;
  return destinations[scene]?.stillImage ?? fallbackStill;
}
