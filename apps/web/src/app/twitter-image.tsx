import { createOgImage, OG_IMAGE_SIZE } from "@/lib/seo/og-image";

export const alt = "PolyGest — plateforme de gestion d'entreprise";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function TwitterImage() {
  return createOgImage("fr");
}
