import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PublicHomePage } from "@/components/marketing/public-home-page";
import { PublicHomeStructuredData } from "@/components/marketing/public-home-structured-data";
import { isLocale } from "@/i18n/locale";
import { getPublicHomeMetadata } from "@/lib/seo/public-home-metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  if (locale === "fr") {
    return {
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return getPublicHomeMetadata("en");
}

export default async function LocalizedHomePage({
  params,
}: PageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  if (locale === "fr") {
    permanentRedirect("/");
  }

  return (
    <>
      <PublicHomeStructuredData locale="en" />
      <PublicHomePage locale="en" />
    </>
  );
}
