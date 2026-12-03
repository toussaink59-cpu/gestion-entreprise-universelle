"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { localeFrom } from "@/i18n/locale";
import { createClient as createSupabaseBrowserClient } from "@/lib/supabase/client";

type DashboardShellProps = {
  children: ReactNode;
  invoicesEnabled: boolean;
  projectsEnabled: boolean;
};

const navigation = [
  { href: "/dashboard", key: "overview", exact: true },
  { href: "/dashboard/clients", key: "clients", exact: false },
  { href: "/dashboard/fournisseurs", key: "suppliers", exact: false },
  { href: "/dashboard/devis", key: "quotes", exact: false },
  { href: "/dashboard/factures", key: "invoices", exact: false },
  { href: "/dashboard/depenses", key: "expenses", exact: false },
  { href: "/dashboard/projets", key: "projects", exact: false },
  { href: "/dashboard/membres", key: "members", exact: false },
] as const;

export function DashboardShell({
  children,
  invoicesEnabled,
  projectsEnabled,
}: DashboardShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const companyId = searchParams.get("company");

  const hrefFor = (href: string) =>
  companyId && href !== "/dashboard"
    ? `${href}?company=${encodeURIComponent(companyId)}`
    : href;
  const t = useTranslations("Dashboard.Navigation");
  const locale = localeFrom(useLocale());
  const mobileNavigationRef = useRef<HTMLElement>(null);
  const [projectActivityState, setProjectActivityState] = useState<{
    companyId: string;
    enabled: boolean;
  } | null>(null);

  useEffect(() => {
    if (!projectsEnabled || !companyId) return;
    let active = true;

    void (async () => {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("companies")
        .select("activity_codes")
        .eq("id", companyId)
        .maybeSingle();

      if (!active) return;
      const codes = !error && Array.isArray(data?.activity_codes)
        ? data.activity_codes.filter((code): code is string => typeof code === "string")
        : [];
      setProjectActivityState({
        companyId,
        enabled: codes.includes("projects") || codes.includes("btp"),
      });
    })();

    return () => {
      active = false;
    };
  }, [companyId, projectsEnabled]);

  const projectNavigationVisible =
    projectsEnabled &&
    (!companyId ||
    (projectActivityState?.companyId === companyId && projectActivityState.enabled));

  const visibleNavigation = navigation.filter((item) => {
    if (item.key === "invoices" && !invoicesEnabled) return false;
    if (item.key === "projects" && !projectNavigationVisible) return false;
    return true;
  });

  useEffect(() => {
    const activeLink =
      mobileNavigationRef.current?.querySelector<HTMLAnchorElement>(
        '[aria-current="page"]',
      );

    activeLink?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }, [pathname]);

return (
    <div className="min-h-screen bg-[var(--pg-canvas)] text-[var(--pg-text)]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--pg-border)] bg-[var(--pg-surface)] lg:flex">
      <div className="flex h-16 items-center border-b border-[var(--pg-border)] px-6">
        <Link
          href="/dashboard"
          className="text-lg font-semibold tracking-tight text-[var(--pg-text)]"
        >
          <BrandLogo size={30} />
        </Link>
      </div>
        <nav
          aria-label={t("ariaLabel")}
          className="flex-1 space-y-1 px-3 py-6"
        >
          <p className="mb-3 px-3 text-xs font-medium text-[var(--pg-text-muted)]">
            {t("workspace")}
          </p>

          {visibleNavigation.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={hrefFor(item.href)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] ${
                  active
                    ? "bg-[var(--pg-surface-subtle)] text-[var(--pg-text)] shadow-[inset_3px_0_0_var(--pg-brand)]"
                    : "text-[var(--pg-text-muted)] hover:bg-[var(--pg-surface-subtle)] hover:text-[var(--pg-text)]"
                }`}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--pg-border)] px-6 py-4">
          <LocaleSwitcher
            locale={locale}
            href="/dashboard"
            label={t("languageLabel")}
          />
          <p className="mt-2 text-xs text-[var(--pg-text-muted)]">
            {t("footer")}
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-[var(--pg-border)] bg-[var(--pg-surface)] lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link
              href="/dashboard"
              className="font-semibold tracking-tight text-[var(--pg-text)]"
            >
              <BrandLogo size={26} />
            </Link>

            <LocaleSwitcher
              locale={locale}
              href="/dashboard"
              label={t("languageLabel")}
            />
          </div>

          <nav
            ref={mobileNavigationRef}
            aria-label={t("ariaLabel")}
            className="flex gap-1 overflow-x-auto px-3 pb-3"
          >
            {visibleNavigation.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={hrefFor(item.href)}
                  aria-current={active ? "page" : undefined}
                  className={`min-h-10 shrink-0 rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] ${
                    active
                      ? "bg-[var(--pg-surface-subtle)] text-[var(--pg-text)]"
                      : "text-[var(--pg-text-muted)] hover:bg-[var(--pg-surface-subtle)]"
                  }`}
                >
                  {t(item.key)}
                </Link>
              );
            })}
          </nav>
        </header>

        {children}
      </div>
    </div>
  );
}
