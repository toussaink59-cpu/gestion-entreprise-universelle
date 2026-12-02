import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PublicHome } from "@/components/marketing/public-home";
import { isLocale } from "@/i18n/locale";
import {
  absoluteSiteUrl,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/site";

const englishUrl = absoluteSiteUrl("/en");

const title = "Business management software for entrepreneurs and SMEs";
const description =
  "PolyGest helps entrepreneurs and SMEs organize multiple businesses, customers, suppliers, commercial quotations and team access.";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale) || locale !== "en") {
    return {
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: englishUrl,
      languages: {
        fr: SITE_URL,
        en: englishUrl,
        "x-default": SITE_URL,
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: englishUrl,
      title,
      description,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  if (locale === "fr") {
    redirect("/");
  }

  return <PublicHome locale="en" />;
}