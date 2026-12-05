import type { ReactNode } from "react";
import Link from "next/link";
import { localePath } from "@/i18n/locale";
import type { Locale } from "@/i18n/locale";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { BrandLogo } from "@/components/ui/brand-logo";
import { LisereMotif } from "@/components/ui/lisere-motif";
import { IDENTITE_TERRE_CLASSES } from "@/lib/fonts";

type AuthRoute = "/login" | "/register" | "/forgot-password" | "/reset-password";

type AuthShellCopy = {
  homeLabel: string;
  languageLabel: string;
};

export function AuthShell({
  title,
  description,
  children,
  footer,
  locale,
  route,
  copy,
  aside,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
  locale: Locale;
  route: AuthRoute;
  copy: AuthShellCopy;
  /** Colonne de présentation optionnelle (voir AuthAside), affichée à partir de 1024 px. */
  aside?: ReactNode;
}) {
  const logo = (
    <Link
      href={localePath(locale, "/")}
      aria-label={copy.homeLabel}
      className="inline-flex rounded-sm"
    >
      <BrandLogo size={36} className="font-titre text-2xl font-bold tracking-tight text-encre" />
    </Link>
  );

  return (
    <div className={`${IDENTITE_TERRE_CLASSES} min-h-screen`}>
      <LisereMotif />

      <div className={[
          "mx-auto grid min-h-[calc(100vh-6px)] w-full max-w-[1180px]",
          aside ? "lg:grid-cols-[5fr_6fr]" : "",
        ].join(" ")}>
        {aside ? (
          <aside
            aria-labelledby="auth-aside-title"
            className="hidden flex-col justify-between border-r border-trait px-10 py-12 lg:flex"
          >
            {logo}
            {aside}
          </aside>
        ) : null}

        <main className="flex flex-col px-4 py-4 sm:px-8 lg:px-14 lg:py-8">
          <header className="flex items-center justify-between gap-4">
            <div className={aside ? "lg:invisible" : undefined}>{logo}</div>
            <LocaleSwitcher locale={locale} href={route} label={copy.languageLabel} />
          </header>

          <section
            aria-labelledby="auth-title"
            className="mx-auto my-auto w-full max-w-[440px] py-8"
          >
            <div className="rounded-md border border-trait bg-surface px-5 py-6 sm:px-8 sm:py-8">
              <h1
                id="auth-title"
                className="text-[1.75rem] font-bold leading-tight tracking-tight text-encre"
              >
                {title}
              </h1>
              <p className="mt-2 text-sm leading-6 text-encre-douce">{description}</p>

              <div className="mt-6">{children}</div>

              {footer ? (
                <div className="mt-6 border-t border-trait pt-5 text-sm text-encre-douce">
                  {footer}
                </div>
              ) : null}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
