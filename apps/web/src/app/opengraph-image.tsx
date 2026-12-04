import { createOgImage, OG_IMAGE_SIZE } from "@/lib/seo/og-image";

export const alt = "PolyGest — gestion des entreprises dans un espace unique";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return createOgImage("fr");
}
