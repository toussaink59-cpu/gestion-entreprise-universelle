import { Suspense } from "react";
import { OnboardingPage } from "@/components/companies/onboarding-page";

type Props = {
  searchParams: Promise<{ error?: string }>;
};

export default function Page({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-4 text-sm">
          Chargement...
        </p>
      }
    >
      <OnboardingPage locale="fr" searchParams={searchParams} />
    </Suspense>
  );
}