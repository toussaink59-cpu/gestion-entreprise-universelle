
"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { localeFrom } from "@/i18n/locale";
import { createClient as createSupabaseBrowserClient } from "@/lib/supabase/client";

type DashboardShellProps = {
  children: ReactNode;
  invoicesEnabled: boolean;
  projectsEnabled: boolean;
};

type CompanyOption = {
  id: string;
  legal_name: string;
  trade_name: string | null;
};

type CompanyContextLabels = {
  active: string;
  choose: string;
  loading: string;
  unavailable: string;
  empty: string;
};

function CompanyContextSelect({
  companies,
  value,
  loading,
  loadError,
  onChange,
  labels,
  compact = false,
}: {
  companies: CompanyOption[];
  value: string;
  loading: boolean;
  loadError: boolean;
  onChange: (companyId: string) => void;
  labels: CompanyContextLabels;
  compact?: boolean;
}) {
  const selectId = useId();

  const placeholder = loading
    ? labels.loading
    : loadError
      ? labels.unavailable
      : companies.length === 0
        ? labels.empty
        : labels.choose;

  return (
    <div className={compact ? "px-4 py-1.5" : "px-4 py-4"}>
      <label htmlFor={selectId} className="block min-w-0">
        <span
          className={
            compact
              ? "sr-only"
              : "mb-1.5 block text-xs font-semibold text-[var(--pg-text-muted)]"
          }
        >
          {labels.active}
        </span>

        <select
          id={selectId}
          value={value}
          disabled={loading || loadError || companies.length === 0}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="block min-h-11 w-full min-w-0 rounded-lg border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-base text-[var(--pg-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] disabled:cursor-not-allowed disabled:opacity-70 sm:text-sm"
        >
          <option value="">{placeholder}</option>

          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.trade_name || company.legal_name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
type NavigationIconName =
  | "overview"
  | "clients"
  | "suppliers"
  | "quotes"
  | "invoices"
  | "expenses"
  | "projects"
  | "members"
  | "menu"
  | "close";

type NavigationKey =
  | "clients"
  | "suppliers"
  | "quotes"
  | "invoices"
  | "expenses"
  | "projects"
  | "members";

type NavigationItem = {
  href: string;
  key: NavigationKey;
  icon: NavigationIconName;
};

const overviewItem = {
  href: "/dashboard",
  key: "overview",
  icon: "overview",
} as const;

const navigationGroups = [
  {
    key: "commercial",
    items: [
      { href: "/dashboard/clients", key: "clients", icon: "clients" },
      { href: "/dashboard/fournisseurs", key: "suppliers", icon: "suppliers" },
      { href: "/dashboard/devis", key: "quotes", icon: "quotes" },
    ],
  },
  {
    key: "finance",
    items: [
      { href: "/dashboard/factures", key: "invoices", icon: "invoices" },
      { href: "/dashboard/depenses", key: "expenses", icon: "expenses" },
    ],
  },
  {
    key: "operations",
    items: [
      { href: "/dashboard/projets", key: "projects", icon: "projects" },
    ],
  },
  {
    key: "team",
    items: [
      { href: "/dashboard/membres", key: "members", icon: "members" },
    ],
  },
] as const satisfies ReadonlyArray<{
  key: "commercial" | "finance" | "operations" | "team";
  items: readonly NavigationItem[];
}>;

function NavigationIcon({
  name,
  className = "size-[18px]",
}: {
  name: NavigationIconName;
  className?: string;
}) {
  let artwork: ReactNode;

  switch (name) {
    case "overview":
      artwork = (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="5" rx="1.5" />
          <rect x="13" y="10" width="8" height="11" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
        </>
      );
      break;
    case "clients":
      artwork = (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      );
      break;
    case "suppliers":
      artwork = (
        <>
          <path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z" />
          <circle cx="7.5" cy="18.5" r="2.5" />
          <circle cx="17.5" cy="18.5" r="2.5" />
          <path d="M14 14h7" />
        </>
      );
      break;
    case "quotes":
      artwork = (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </>
      );
      break;
    case "invoices":
      artwork = (
        <>
          <path d="M5 3h14v18l-3-2-4 2-4-2-3 2z" />
          <path d="M8 8h8M8 12h8M8 16h4" />
        </>
      );
      break;
    case "expenses":
      artwork = (
        <>
          <rect x="2.5" y="5" width="19" height="14" rx="2" />
          <path d="M2.5 10h19" />
          <path d="M16 15h2" />
          <path d="M6 5V3.5h12V5" />
        </>
      );
      break;
    case "projects":
      artwork = (
        <>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
        </>
      );
      break;
    case "members":
      artwork = (
        <>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2.5 20v-1.5A4.5 4.5 0 0 1 7 14h4a4.5 4.5 0 0 1 4.5 4.5V20z" />
          <path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.5a4.5 4.5 0 0 1 3.5 4.3V20" />
        </>
      );
      break;
    case "menu":
      artwork = (
        <>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </>
      );
      break;
    case "close":
      artwork = (
        <>
          <path d="m18 6-12 12M6 6l12 12" />
        </>
      );
      break;
  }

  return (
    <svg
      aria-hidden="true"
      width={18}
      height={18}
      style={{ width: 18, height: 18, flexShrink: 0 }}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {artwork}
    </svg>
  );
}

function NavigationLink({
  href,
  label,
  icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: NavigationIconName;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] ${
        active
          ? "bg-[var(--pg-surface-subtle)] text-[var(--pg-text)] shadow-[inset_3px_0_0_var(--pg-brand)]"
          : "text-[var(--pg-text-muted)] hover:bg-[var(--pg-surface-subtle)] hover:text-[var(--pg-text)]"
      }`}
    >
      <NavigationIcon name={icon} />
      <span>{label}</span>
    </Link>
  );
}

export function DashboardShell({
  children,
  invoicesEnabled,
  projectsEnabled,
}: DashboardShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const companyId = searchParams.get("company");
  const router = useRouter();

  const [companyOptions, setCompanyOptions] = useState<CompanyOption[]>([]);
  const [companyOptionsLoading, setCompanyOptionsLoading] = useState(true);
  const [companyOptionsError, setCompanyOptionsError] = useState(false);

  const requestedCompanyIsAvailable =
    companyId !== null &&
    companyOptions.some((company) => company.id === companyId);

  const shouldUseDefaultCompany =
    (!companyId || !requestedCompanyIsAvailable) &&
    (pathname === "/dashboard" ||
      (!companyId && companyOptions.length === 1));

  const activeCompanyId = requestedCompanyIsAvailable
    ? companyId
    : shouldUseDefaultCompany
      ? companyOptions[0]?.id ?? null
      : null;

  const t = useTranslations("Dashboard.Navigation");
  const locale = localeFrom(useLocale());

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileNavigationDialogRef = useRef<HTMLDialogElement>(null);
  const [projectActivityState, setProjectActivityState] = useState<{
    companyId: string;
    enabled: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const supabase = createSupabaseBrowserClient();

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          throw new Error("Unable to load the active workspace.");
        }

        const { data: memberships, error: membershipError } = await supabase
          .from("company_memberships")
          .select("company_id")
          .eq("user_id", user.id)
          .eq("status", "active");

        if (membershipError) throw membershipError;

        const companyIds = [
          ...new Set((memberships ?? []).map((membership) => membership.company_id)),
        ];

        if (companyIds.length === 0) {
          if (active) setCompanyOptions([]);
          return;
        }

        const { data: companyRows, error: companyError } = await supabase
          .from("companies")
          .select("id, legal_name, trade_name")
          .in("id", companyIds)
          .order("legal_name");

        if (companyError) throw companyError;

        if (active) {
          setCompanyOptions((companyRows ?? []) as unknown as CompanyOption[]);
        }
      } catch {
        if (active) setCompanyOptionsError(true);
      } finally {
        if (active) setCompanyOptionsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);
  // Keep the selected company in every dashboard link.
  const hrefFor = (href: string) => {
    if (!activeCompanyId) return href;

    const query = new URLSearchParams({ company: activeCompanyId });
    return `${href}?${query.toString()}`;
  };

  useEffect(() => {
    if (!activeCompanyId) return;

    if (!projectsEnabled || !activeCompanyId) return;

    let active = true;

    void (async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("companies")
          .select("activity_codes")
          .eq("id", activeCompanyId)
          .maybeSingle();

        if (!active) return;

        const codes =
          !error && Array.isArray(data?.activity_codes)
            ? data.activity_codes.filter(
                (code): code is string => typeof code === "string",
              )
            : [];

        setProjectActivityState({
          companyId: activeCompanyId,
          enabled: codes.includes("projects") || codes.includes("btp"),
        });
      } catch {
        if (!active) return;

        // Hide the module if its company activities cannot be verified.
        setProjectActivityState({ companyId: activeCompanyId, enabled: false });
      }
    })();

    return () => {
      active = false;
    };
  }, [activeCompanyId, projectsEnabled]);

  const projectNavigationVisible =
    projectsEnabled &&
    (!activeCompanyId ||
      (projectActivityState?.companyId === activeCompanyId &&
        projectActivityState.enabled));

  const visibleNavigationGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.key === "invoices" && !invoicesEnabled) return false;
        if (item.key === "projects" && !projectNavigationVisible) return false;
        return true;
      }),
    }))
    .filter((group) => group.items.length > 0);

  const isActive = (href: string, exact = false) =>
    exact
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  useEffect(() => {
    const dialog = mobileNavigationDialogRef.current;
    if (!dialog) return;

    if (mobileMenuOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileMenuOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileMenuOpen]);

  const handleCompanyChange = (nextCompanyId: string) => {
    if (!nextCompanyId || nextCompanyId === activeCompanyId) return;

    setMobileMenuOpen(false);
    router.push(`/dashboard?company=${encodeURIComponent(nextCompanyId)}`);
  };

  const companySelectLabels: CompanyContextLabels = {
    active: t("activeCompany"),
    choose: t("chooseCompany"),
    loading: t("loadingCompanies"),
    unavailable: t("companyLoadError"),
    empty: t("noCompanies"),
  };

  return (
    <div className="min-h-screen bg-[var(--pg-canvas)] text-[var(--pg-text)]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--pg-border)] bg-[var(--pg-surface)] lg:flex">
        <div className="flex h-[76px] shrink-0 items-center border-b border-[var(--pg-border)] px-6">
          <Link
            href={hrefFor("/dashboard")}
            aria-label={t("homeLabel")}
            className="rounded-sm text-lg font-semibold tracking-tight text-[var(--pg-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pg-focus)]"
          >
            <BrandLogo size={30} />
          </Link>
        </div>

        <CompanyContextSelect
          companies={companyOptions}
          value={activeCompanyId ?? ""}
          loading={companyOptionsLoading}
          loadError={companyOptionsError}
          onChange={handleCompanyChange}
          labels={companySelectLabels}
        />

        <nav
          aria-label={t("ariaLabel")}
          className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 py-6"
        >
          <NavigationLink
            href={hrefFor(overviewItem.href)}
            label={t("overview")}
            icon={overviewItem.icon}
            active={isActive(overviewItem.href, true)}
          />

          {visibleNavigationGroups.map((group) => (
            <section key={group.key} className="space-y-2">
              <h2 className="px-3 text-xs font-semibold text-[var(--pg-text-muted)]">
                {t(`groups.${group.key}`)}
              </h2>

              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavigationLink
                    key={item.href}
                    href={hrefFor(item.href)}
                    label={t(item.key)}
                    icon={item.icon}
                    active={isActive(item.href)}
                  />
                ))}
              </div>
            </section>
          ))}
        </nav>

        <div className="shrink-0 border-t border-[var(--pg-border)] px-5 py-4">
          <LocaleSwitcher
            locale={locale}
            href="/dashboard"
            label={t("languageLabel")}
            companyId={activeCompanyId}
          />
          <p className="mt-2 text-xs text-[var(--pg-text-muted)]">
            {t("footer")}
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 border-b border-[var(--pg-border)] bg-[var(--pg-surface)] lg:hidden">
          <div className="flex h-14 items-center justify-between gap-3 px-4">
            <Link
              href={hrefFor("/dashboard")}
              aria-label={t("homeLabel")}
              className="min-w-0 rounded-sm text-base font-semibold tracking-tight text-[var(--pg-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pg-focus)]"
            >
              <BrandLogo size={26} />
            </Link>

            <button
              type="button"
              aria-label={mobileMenuOpen ? t("closeMenu") : t("openMenu")}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-dashboard-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-[var(--pg-control-border)] bg-[var(--pg-surface)] text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]"
            >
              <NavigationIcon
                name={mobileMenuOpen ? "close" : "menu"}
                className="size-5"
              />
            </button>
          </div>

          <CompanyContextSelect
            companies={companyOptions}
            value={activeCompanyId ?? ""}
            loading={companyOptionsLoading}
            loadError={companyOptionsError}
            onChange={handleCompanyChange}
            labels={companySelectLabels}
            compact
          />

          <dialog
            ref={mobileNavigationDialogRef}
            id="mobile-dashboard-navigation"
            aria-label={t("ariaLabel")}
            onClose={() => setMobileMenuOpen(false)}
            className="fixed inset-0 m-0 h-dvh max-h-dvh w-full max-w-none border-0 bg-transparent p-0 text-[var(--pg-text)] backdrop:bg-transparent"
          >
            <div
              className="grid h-full"
              style={{ gridTemplateColumns: "min(86vw, 22.5rem) minmax(0, 1fr)" }}
            >
              <nav
                aria-label={t("ariaLabel")}
                className="flex min-h-0 flex-col overflow-y-auto border-r border-[var(--pg-border)] bg-[var(--pg-surface)] shadow-2xl"
              >
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--pg-border)] px-4">
                  <h2 className="text-sm font-semibold text-[var(--pg-text)]">
                    {t("workspace")}
                  </h2>

                  <button
                    type="button"
                    aria-label={t("closeMenu")}
                    onClick={closeMobileMenu}
                    className="inline-flex size-11 items-center justify-center rounded-lg text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]"
                  >
                    <NavigationIcon name="close" className="size-5" />
                  </button>
                </div>

                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5">
                  <NavigationLink
                    href={hrefFor(overviewItem.href)}
                    label={t("overview")}
                    icon={overviewItem.icon}
                    active={isActive(overviewItem.href, true)}
                    onClick={closeMobileMenu}
                  />

                  {visibleNavigationGroups.map((group) => (
                    <section key={group.key} className="space-y-2">
                      <h2 className="px-3 text-xs font-semibold text-[var(--pg-text-muted)]">
                        {t(`groups.${group.key}`)}
                      </h2>

                      <div className="space-y-1">
                        {group.items.map((item) => (
                          <NavigationLink
                            key={item.href}
                            href={hrefFor(item.href)}
                            label={t(item.key)}
                            icon={item.icon}
                            active={isActive(item.href)}
                            onClick={closeMobileMenu}
                          />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>

                <div className="shrink-0 border-t border-[var(--pg-border)] px-4 py-4">
                  <LocaleSwitcher
                    locale={locale}
                    href="/dashboard"
                    label={t("languageLabel")}
                    companyId={activeCompanyId}
                  />
                  <p className="mt-2 text-xs text-[var(--pg-text-muted)]">
                    {t("footer")}
                  </p>
                </div>
              </nav>

              <button
                type="button"
                tabIndex={-1}
                aria-label={t("closeMenu")}
                onClick={closeMobileMenu}
                className="h-full w-full cursor-default bg-black/40"
              />
            </div>
          </dialog>
        </header>

        {children}
      </div>
    </div>
  );
}
