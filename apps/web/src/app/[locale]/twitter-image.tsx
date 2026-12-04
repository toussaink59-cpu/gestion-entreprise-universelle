import { createOgImage, OG_IMAGE_SIZE } from "@/lib/seo/og-image";

export const alt = "PolyGest — business management platform";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

type ImageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LocalizedImage({ params }: ImageProps) {
  const { locale } = await params;
  return createOgImage(locale === "en" ? "en" : "fr");
}
