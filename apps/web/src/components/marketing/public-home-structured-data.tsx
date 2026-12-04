import {
  getPublicHomeSeo,
  type PublicLocale,
} from "@/lib/seo/public-home-metadata";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";

export function PublicHomeStructuredData({
  locale,
}: {
  locale: PublicLocale;
}) {
  const seo = getPublicHomeSeo(locale);
  const language = locale === "en" ? "en" : "fr";

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: language,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
      {
        "@type": "WebPage",
        "@id": `${seo.url}/#webpage`,
        name: seo.title,
        description: seo.description,
        url: seo.url,
        inLanguage: language,
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
        },
      },
    ],
  };

  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
