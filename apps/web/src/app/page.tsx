import type { Metadata } from "next";
import { PublicHomePage } from "@/components/marketing/public-home-page";
import { PublicHomeStructuredData } from "@/components/marketing/public-home-structured-data";
import { getPublicHomeMetadata } from "@/lib/seo/public-home-metadata";

export const metadata: Metadata = getPublicHomeMetadata("fr");

export default function HomePage() {
  return (
    <>
      <PublicHomeStructuredData locale="fr" />
      <PublicHomePage locale="fr" />
    </>
  );
}
