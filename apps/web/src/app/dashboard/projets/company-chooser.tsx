import Link from "next/link";
import type { ProjectCompany } from "./workspace";

export function ProjectCompanyChooser({
  companies,
  labels,
}: {
  companies: ProjectCompany[];
  labels: { title: string; description: string; open: string; back: string };
}) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 sm:p-6">
        <h1 className="text-xl font-semibold text-[var(--pg-text)]">{labels.title}</h1>
        <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{labels.description}</p>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {companies.map((company) => (
            <Link
              key={company.id}
              href={"/dashboard/projets?company=" + encodeURIComponent(company.id)}
              className="rounded-md border border-[var(--pg-border)] p-4 hover:bg-[var(--pg-surface-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]"
            >
              <span className="block font-semibold text-[var(--pg-text)]">{company.trade_name || company.legal_name}</span>
              <span className="mt-1 block text-sm text-[var(--pg-text-muted)]">{company.legal_name}</span>
              <span className="mt-3 inline-block text-sm font-medium text-[var(--pg-accent)]">{labels.open} â†’</span>
            </Link>
          ))}
        </div>
        <p className="mt-5 text-sm">
          <Link href="/dashboard" className="font-medium text-[var(--pg-accent)] underline-offset-4 hover:underline">{labels.back}</Link>
        </p>
      </section>
    </main>
  );
}