import type { Metadata } from "next";
import {
  absoluteSiteUrl,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/site";

export type PublicLocale = "fr" | "en";

export function getPublicHomeSeo(locale: PublicLocale) {
  const english = locale === "en";

  return {
    url: english ? absoluteSiteUrl("/en") : SITE_URL,
    title: english
      ? "PolyGest | Business management software for entrepreneurs and SMEs"
      : "PolyGest | Logiciel de gestion pour entrepreneurs et PME",
    description: english
      ? "Organize customers, suppliers, quotes, expenses, projects and teams in one workspace. Prepare invoice drafts and manage one or multiple businesses."
      : "Organisez vos clients, fournisseurs, devis, dépenses, projets et équipes dans un espace unique. Préparez des brouillons de factures et pilotez une ou plusieurs entreprises.",
    imageAlt: english
      ? "PolyGest business management platform"
      : "PolyGest, plateforme de gestion d'entreprise",
  };
}

export function getPublicHomeMetadata(locale: PublicLocale): Metadata {
  const seo = getPublicHomeSeo(locale);
  const englishUrl = absoluteSiteUrl("/en");

  // Only the configured HTTPS production origin is indexable.
  // Localhost and preview deployments remain noindex.
  const indexable =
    process.env.NODE_ENV === "production" &&
    SITE_URL.startsWith("https://") &&
    process.env.NEXT_PUBLIC_APP_URL?.trim() === SITE_URL;


  return {
    title: seo.title,
    description: seo.description,

    robots: {
      index: indexable,
      follow: indexable,
    },

    alternates: {
      canonical: seo.url,
      languages: {
        fr: SITE_URL,
        en: englishUrl,
        "x-default": SITE_URL,
      },
    },

    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: locale === "en" ? "en_US" : "fr_FR",
      alternateLocale: locale === "en" ? "fr_FR" : "en_US",
      url: seo.url,
      title: seo.title,
      description: seo.description,
    },

    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
    },
  };
}
