import type { MetadataRoute } from "next";
import { absoluteSiteUrl, SITE_URL } from "@/lib/seo/site";

const englishUrl = absoluteSiteUrl("/en");

const languages = {
  fr: SITE_URL,
  en: englishUrl,
  "x-default": SITE_URL,
};

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      changeFrequency: "monthly",
      priority: 1,
      alternates: { languages },
    },
    {
      url: englishUrl,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: { languages },
    },
  ];
}