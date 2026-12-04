import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page introuvable | Page not found | PolyGest",
  description:
    "Cette adresse ne correspond à aucune page PolyGest. This address does not match a PolyGest page.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body
        className="min-h-screen bg-[var(--pg-canvas)] text-[var(--pg-text)] antialiased"
        style={{ fontFamily: "system-ui, sans-serif" }}
      >
        <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-12">
          <p className="text-sm font-semibold text-[var(--pg-accent)]">PolyGest</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--pg-text)] sm:text-4xl">
            Page introuvable / Page not found
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[var(--pg-text-muted)]">
            <span lang="fr">
              L’adresse demandée ne correspond à aucune page PolyGest.
            </span>{" "}
            <span lang="en">
              The requested address does not match a PolyGest page.
            </span>
          </p>
          <nav
            aria-label="Navigation / Navigation"
            className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold"
          >
            <Link
              href="/"
              className="rounded-sm text-[var(--pg-accent)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pg-focus)]"
            >
              Accueil
            </Link>
            <Link
              href="/en"
              lang="en"
              className="rounded-sm text-[var(--pg-accent)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pg-focus)]"
            >
              English home
            </Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
