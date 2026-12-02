import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OnboardingPage } from "@/components/companies/onboarding-page";
import { isLocale } from "@/i18n/locale";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function Page({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  return (
    <Suspense
      fallback={
        <p role="status" className="p-4 text-sm">
          {locale === "en" ? "Loading..." : "Chargement..."}
        </p>
      }
    >
      <OnboardingPage locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}