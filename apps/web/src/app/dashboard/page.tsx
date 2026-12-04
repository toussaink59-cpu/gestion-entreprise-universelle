
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { isInvoiceModuleEnabled } from "@/lib/features";
import { canReadBusinessDashboard } from "@/lib/security/dashboard-role-permissions";

export const instant = false;

const MEMBER_ADMIN_ROLES = new Set(["owner", "company_admin"]);

type ContactPreview = {
  id: string;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
};

type Tally = { count: number | null };

type DashboardPageProps = {
  searchParams: Promise<{ company?: string | string[] }>;
};

type WorkItem = {
  key: "quotesSent" | "quotesDraft" | "invoicesDraft" | "expensesDraft";
  tally: Tally | null;
  href: string;
};

const PRIMARY_LINK =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--pg-accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";

const SECONDARY_BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--pg-text)] transition-colors hover:bg-[var(--pg-surface-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";

const TEXT_LINK =
  "inline-flex min-h-11 items-center font-semibold text-[var(--pg-accent)] underline-offset-4 transition-colors hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const t = await getTranslations("Dashboard.Home");

  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <PageHeader
            title={t("title")}
            description={t("loadingDescription")}
          />

          <div
            role="status"
            aria-label={t("loadingLabel")}
            className="space-y-5"
          >
            <div className="h-28 animate-pulse rounded-2xl bg-[var(--pg-surface-subtle)] motion-reduce:animate-none" />
            <div className="h-40 animate-pulse rounded-2xl bg-[var(--pg-surface-subtle)] motion-reduce:animate-none" />
          </div>
        </main>
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }: DashboardPageProps) {
  await connection();

  const params = await searchParams;
  const requestedCompanyId =
    typeof params.company === "string" ? params.company : null;

  const t = await getTranslations("Dashboard.Home");
  const invoicesEnabled = isInvoiceModuleEnabled();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: memberships, error: membershipError } = await supabase
    .from("company_memberships")
    .select("company_id, role_code")
    .eq("user_id", user.id)
    .eq("status", "active");

  if (membershipError) {
    console.error("Dashboard memberships failed:", {
      code: membershipError.code,
    });

    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <PageHeader title={t("title")} />

        <p
          role="alert"
          className="rounded-xl border border-[#E7CACA] bg-[#FAF0F0] p-4 text-sm leading-6 text-[#963F3F]"
        >
          {t("membershipError")} {t("membershipErrorHelp")}
        </p>

        <form action={signOut} className="mt-6">
          <button className={SECONDARY_BUTTON} type="submit">
            {t("signOut")}
          </button>
        </form>
      </main>
    );
  }

  const companyIds = [
    ...new Set((memberships ?? []).map((membership) => membership.company_id)),
  ];

  if (companyIds.length === 0) redirect("/onboarding");

  // Ne pas lire activity_codes ici : son déploiement peut être indépendant
  // du déploiement applicatif. Le tableau de bord reste disponible sans cette colonne.
  const { data: companies, error: companiesError } = await supabase
    .from("companies")
    .select("id, legal_name, trade_name, default_currency")
    .in("id", companyIds)
    .order("legal_name");

  const companyList = companies ?? [];

  const selectedCompany =
    companyList.find((company) => company.id === requestedCompanyId) ??
    companyList[0] ??
    null;

  const selectedMembership = selectedCompany
    ? (memberships ?? []).find(
        (membership) => membership.company_id === selectedCompany.id,
      )
    : null;

  const role = String(selectedMembership?.role_code ?? "");

  const canReadBusiness = selectedCompany
    ? canReadBusinessDashboard(role)
    : false;

  const canManageMembers = MEMBER_ADMIN_ROLES.has(role);

  const companyQuery = selectedCompany
    ? `?company=${encodeURIComponent(selectedCompany.id)}`
    : "";

  let work: WorkItem[] = [];

  let customers: { rows: ContactPreview[]; failed: boolean } = {
    rows: [],
    failed: false,
  };

  let suppliers: { rows: ContactPreview[]; failed: boolean } = {
    rows: [],
    failed: false,
  };

  if (selectedCompany && canReadBusiness) {
    const countOf = async (
      table: string,
      status: string,
    ): Promise<Tally> => {
      const { count, error } = await supabase
        .from(table)
        .select("id", { count: "exact", head: true })
        .eq("company_id", selectedCompany.id)
        .eq("status", status);

      if (error) {
        console.error("Dashboard count failed:", {
          table,
          code: error.code,
        });

        return { count: null };
      }

      return { count: count ?? 0 };
    };

    const previews = async (table: "customers" | "suppliers") => {
      const { data, error } = await supabase
        .from(table)
        .select("id, name, contact_name, email, phone")
        .eq("company_id", selectedCompany.id)
        .eq("status", "active")
        .order("updated_at", { ascending: false })
        .limit(5);

      if (error) {
        console.error("Dashboard preview failed:", {
          table,
          code: error.code,
        });
      }

      return {
        rows: (data ?? []) as ContactPreview[],
        failed: Boolean(error),
      };
    };

    const [
      quotesSent,
      quotesDraft,
      invoicesDraft,
      expensesDraft,
      customerRows,
      supplierRows,
    ] = await Promise.all([
      countOf("quotes", "sent"),
      countOf("quotes", "draft"),
      invoicesEnabled
        ? countOf("invoices", "draft")
        : Promise.resolve(null),
      countOf("expenses", "draft"),
      previews("customers"),
      previews("suppliers"),
    ]);

    work = [
      {
        key: "quotesSent",
        tally: quotesSent,
        href: "/dashboard/devis",
      },
      {
        key: "quotesDraft",
        tally: quotesDraft,
        href: "/dashboard/devis",
      },
      ...(invoicesEnabled
        ? [
            {
              key: "invoicesDraft" as const,
              tally: invoicesDraft,
              href: "/dashboard/factures",
            },
          ]
        : []),
      {
        key: "expensesDraft",
        tally: expensesDraft,
        href: "/dashboard/depenses",
      },
    ];

    customers = customerRows;
    suppliers = supplierRows;
  }

  const fullName = user.user_metadata?.full_name
    ? String(user.user_metadata.full_name)
    : null;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader
        title={t("title")}
        description={
          fullName ? t("welcomeNamed", { name: fullName }) : t("welcome")
        }
        actions={
          <>
            <Link
              href="/dashboard/entreprises/nouvelle"
              className={PRIMARY_LINK}
            >
              {t("createCompany")}
            </Link>

            <form action={signOut}>
              <button className={SECONDARY_BUTTON} type="submit">
                {t("signOut")}
              </button>
            </form>
          </>
        }
      />

      <p className="-mt-3 mb-7 text-xs text-[var(--pg-text-muted)]">
        {t("account", {
          email: user.email ?? t("emailUnavailable"),
        })}
      </p>

      {companiesError ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-[#E7CACA] bg-[#FAF0F0] p-4 text-sm text-[#963F3F]"
        >
          {t("companiesError")}
        </p>
      ) : null}

      {!companiesError && companyList.length === 0 ? (
        <EmptyState
          title={t("noCompaniesTitle")}
          description={t("noCompaniesDescription")}
          action={
            <Link
              href="/dashboard/entreprises/nouvelle"
              className={PRIMARY_LINK}
            >
              {t("createCompany")}
            </Link>
          }
        />
      ) : null}

      {!companiesError && selectedCompany ? (
        <div className="space-y-8">
          {companyList.length > 1 ? (
            <section aria-label={t("title")} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--pg-text-muted)]">
                  {t("title")}
                </p>

                <span className="text-xs text-[var(--pg-text-muted)]">
                  {companyList.length}
                </span>
              </div>

              <nav
                aria-label={t("title")}
                className="-mx-1 flex max-w-full gap-2 overflow-x-auto px-1 pb-2"
              >
                {companyList.map((company) => {
                  const active = company.id === selectedCompany.id;

                  return (
                    <Link
                      key={company.id}
                      href={`/dashboard?company=${encodeURIComponent(company.id)}`}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex min-h-11 shrink-0 items-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] ${
                        active
                          ? "border-[var(--pg-accent)] bg-[var(--pg-accent)] text-white shadow-sm"
                          : "border-[var(--pg-border)] bg-[var(--pg-surface)] text-[var(--pg-text)] hover:border-[var(--pg-accent)] hover:bg-[var(--pg-surface-subtle)]"
                      }`}
                    >
                      {company.trade_name || company.legal_name}
                    </Link>
                  );
                })}
              </nav>
            </section>
          ) : null}

          <section
            aria-labelledby={`company-${selectedCompany.id}`}
            className="space-y-8"
          >
            {/* Entreprise active */}
            <div className="relative overflow-hidden rounded-2xl border border-[var(--pg-border)] bg-[var(--pg-surface)] shadow-sm">
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1 bg-[var(--pg-accent)]"
              />

              <div className="flex flex-col justify-between gap-5 p-5 pl-6 sm:flex-row sm:items-center sm:p-6 sm:pl-7">
                <div className="min-w-0">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--pg-text-muted)]">
                    {t("legalName", {
                      name: selectedCompany.legal_name,
                    })}
                  </p>

                  <h2
                    id={`company-${selectedCompany.id}`}
                    className="break-words text-2xl font-bold tracking-tight text-[var(--pg-text)] sm:text-3xl"
                  >
                    {selectedCompany.trade_name || selectedCompany.legal_name}
                  </h2>

                  <div className="mt-3">
                    <span className="inline-flex items-center rounded-lg bg-[var(--pg-surface-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--pg-text-muted)]">
                      {t("currency", {
                        currency: selectedCompany.default_currency,
                      })}
                    </span>
                  </div>
                </div>

                {canManageMembers ? (
                  <Link
                    href={`/dashboard/membres${companyQuery}`}
                    className={`${SECONDARY_BUTTON} shrink-0`}
                  >
                    {t("manageMembers")}
                  </Link>
                ) : null}
              </div>
            </div>

            {/* Éléments à traiter */}
            {canReadBusiness ? (
              <section aria-labelledby="dashboard-work-title">
                <div className="mb-5">
                  <h3
                    id="dashboard-work-title"
                    className="text-lg font-bold tracking-tight text-[var(--pg-text)] sm:text-xl"
                  >
                    {t("workTitle")}
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {work.map((item) => {
                    const count = item.tally?.count ?? null;
                    const hasPending = count !== null && count > 0;

                    return (
                      <Link
                        key={item.key}
                        href={`${item.href}${companyQuery}`}
                        className="group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-2xl border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[var(--pg-accent)] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)] motion-reduce:transform-none motion-reduce:transition-none"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-0 left-0 w-1 ${
                            hasPending
                              ? "bg-[var(--pg-accent)]"
                              : "bg-[var(--pg-border)]"
                          }`}
                        />

                        <span className="flex items-start justify-between gap-3">
                          <span className="max-w-[85%] text-sm font-semibold leading-6 text-[var(--pg-text-muted)] transition-colors group-hover:text-[var(--pg-text)]">
                            {t(`work.${item.key}`)}
                          </span>

                          <span
                            aria-hidden="true"
                            className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                              hasPending
                                ? "bg-[var(--pg-accent)]"
                                : "bg-[var(--pg-border)]"
                            }`}
                          />
                        </span>

                        <span
                          className={`mt-5 text-4xl font-bold tracking-tight tabular-nums ${
                            hasPending
                              ? "text-[var(--pg-accent)]"
                              : "text-[var(--pg-text)]"
                          }`}
                        >
                          {count === null
                            ? t("countUnavailable")
                            : count}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {/* Répertoires */}
            {canReadBusiness ? (
              <section
                aria-label={`${t("customerDirectory")} / ${t("supplierDirectory")}`}
                className="grid gap-5 lg:grid-cols-2"
              >
                <DirectoryPreview
                  title={t("customerDirectory")}
                  rows={customers.rows}
                  failed={customers.failed}
                  empty={t("customerEmpty")}
                  failedLabel={t("previewError")}
                  open={t("openCustomers")}
                  href={`/dashboard/clients${companyQuery}`}
                  note={t("recentCount", { count: 5 })}
                />

                <DirectoryPreview
                  title={t("supplierDirectory")}
                  rows={suppliers.rows}
                  failed={suppliers.failed}
                  empty={t("supplierEmpty")}
                  failedLabel={t("previewError")}
                  open={t("openSuppliers")}
                  href={`/dashboard/fournisseurs${companyQuery}`}
                  note={t("recentCount", { count: 5 })}
                />
              </section>
            ) : null}
          </section>
        </div>
      ) : null}
    </main>
  );
}

function DirectoryPreview({
  title,
  rows,
  failed,
  empty,
  failedLabel,
  open,
  href,
  note,
}: {
  title: string;
  rows: ContactPreview[];
  failed: boolean;
  empty: string;
  failedLabel: string;
  open: string;
  href: string;
  note: string;
}) {
  return (
    <div className="h-full min-w-0 rounded-2xl border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-bold tracking-tight text-[var(--pg-text)]">
          {title}
        </h3>

        <span className="text-xs text-[var(--pg-text-muted)]">
          {note}
        </span>
      </div>

      {failed ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-[#E7CACA] bg-[#FAF0F0] p-3 text-sm leading-6 text-[#963F3F]"
        >
          {failedLabel}
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-4 rounded-xl bg-[var(--pg-surface-subtle)] p-4 text-sm leading-6 text-[var(--pg-text-muted)]">
          {empty}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--pg-border)] border-y border-[var(--pg-border)]">
          {rows.map((row) => (
            <li key={row.id} className="py-4">
              <p className="truncate text-sm font-semibold text-[var(--pg-text)]">
                {row.name}
              </p>

              {row.contact_name ? (
                <p className="mt-1 truncate text-xs text-[var(--pg-text-muted)]">
                  {row.contact_name}
                </p>
              ) : null}

              {row.email || row.phone ? (
                <p className="mt-1 break-words text-xs leading-5 text-[var(--pg-text-muted)]">
                  {[row.email, row.phone].filter(Boolean).join(" · ")}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <Link href={href} className={`${TEXT_LINK} mt-3`}>
        {open}
      </Link>
    </div>
  );
}
