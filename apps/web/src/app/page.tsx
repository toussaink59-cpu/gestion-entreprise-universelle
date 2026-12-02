import type { Metadata } from "next";
import { PublicHome } from "@/components/marketing/public-home";
import {
  absoluteSiteUrl,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/site";

const englishUrl = absoluteSiteUrl("/en");

const title = "Logiciel de gestion d’entreprise pour entrepreneurs et PME";
const description =
  "PolyGest aide les entrepreneurs et PME à organiser plusieurs entreprises, leurs clients, fournisseurs, devis commerciaux et accès d’équipe.";

export const metadata: Metadata = {
  title,
  description,
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: SITE_URL,
    languages: {
      fr: SITE_URL,
      en: englishUrl,
      "x-default": SITE_URL,
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
    title,
    description,
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function HomePage() {
  return <PublicHome locale="fr" />;
}