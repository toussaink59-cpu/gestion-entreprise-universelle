import { Suspense } from "react";
import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";

import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  canActivateMember,
  invitationRolesForActor,
  type MemberInvitationRole,
} from "@/lib/security/member-invitation-validation";
import { activateCompanyMember, inviteCompanyMember, resendCompanyMemberInvitation } from "./actions";
import { InvitationLinkReveal } from "./invitation-link-reveal";

export const instant = false;

type SearchParams = Promise<{
  company?: string;
  error?: string;
  success?: string;
}>;

type CompanyRow = { id: string; legal_name: string; trade_name: string | null };
type CompanyMember = {
  membership_id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  role_code: string;
  status: string;
  invited_by: string | null;
  created_at: string;
  email_sent_at: string | null;
  accepted_at: string | null;
  expires_at: string | null;
};
type InvitationMetadata = {
  membership_id: string;
  email_sent_at: string | null;
  accepted_at: string | null;
  expires_at: string | null;
};

const INPUT_CLASS = "mt-1 block w-full rounded-lg border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2.5 text-sm text-[var(--pg-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const BUTTON_CLASS = "inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--pg-accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]";
const SECONDARY_BUTTON_CLASS = "inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-3 py-2 text-sm font-medium text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)]";

type RoleLabels = Record<MemberInvitationRole, string>;
type StatusLabels = {
  active: string;
  invitationConfirmed: string;
  invitationPending: string;
  revoked: string;
};

function roleLabel(value: string, labels: RoleLabels): string {
  return labels[value as MemberInvitationRole] ?? value;
}

function statusLabel(value: string, acceptedAt: string | null, labels: StatusLabels): string {
  if (value === "active") return labels.active;
  if (value === "invited" && acceptedAt) return labels.invitationConfirmed;
  if (value === "invited") return labels.invitationPending;
  if (value === "revoked") return labels.revoked;
  return value;
}

function statusClass(value: string): string {
  if (value === "active") return "bg-[#EEF5F0] text-[#285C45]";
  if (value === "invited") return "bg-[#F8F4EA] text-[#76571F]";
  return "bg-[var(--pg-surface-subtle)] text-[var(--pg-text-muted)]";
}

function LoadingFallback({ loading }: { loading: string }) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div role="status" aria-live="polite" className="rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-6 text-sm text-[var(--pg-text-muted)]">
        {loading}
      </div>
    </main>
  );
}

export default async function MembersPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("Members");
  return (
    <Suspense fallback={<LoadingFallback loading={t("loading")} />}>
      <MembersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function MembersContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const t = await getTranslations("Members");
  const locale = await getLocale();
  const roleLabels: RoleLabels = {
    employee: t("roles.employee"),
    finance: t("roles.finance"),
    sales_purchasing: t("roles.salesPurchasing"),
    auditor: t("roles.auditor"),
    company_admin: t("roles.companyAdmin"),
    owner: t("roles.owner"),
  };
  const statusLabels: StatusLabels = {
    active: t("statuses.active"),
    invitationConfirmed: t("statuses.invitationConfirmed"),
    invitationPending: t("statuses.invitationPending"),
    revoked: t("statuses.revoked"),
  };
  const errorMessages: Record<string, string> = {
    invalid: t("errors.invalid"),
    access: t("errors.access"),
    permission: t("errors.permission"),
    duplicate: t("errors.duplicate"),
    "no-account": t("errors.noAccount"),
    "email-config": t("errors.emailConfig"),
    "email-failed": t("errors.emailFailed"),
    "email-rate-limit": t("errors.emailRateLimit"),
    save: t("errors.save"),
    "not-found": t("errors.notFound"),
    "email-not-confirmed": t("errors.emailNotConfirmed"),
  };
  const successMessages: Record<string, string> = {
    invited: t("success.invited"),
    "invited-link": t("success.invitedLink"),
    resent: t("success.resent"),
    activated: t("success.activated"),
  };
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/login");

  const { data: membershipData, error: membershipError } = await supabase
    .from("company_memberships")
    .select("company_id, role_code")
    .eq("user_id", user.id)
    .eq("status", "active");

  if (membershipError) {
    return <main className="mx-auto w-full max-w-5xl px-4 py-10"><p role="alert" className="rounded-lg border border-[#E7CACA] bg-[#FAF0F0] p-4 text-[#963F3F]">{t("errors.membershipAccess")}</p><p className="mt-4"><Link className="text-[var(--pg-accent)] hover:underline" href="/dashboard">{t("backDashboard")}</Link></p></main>;
  }

  const memberships = membershipData ?? [];
  if (memberships.length === 0) redirect("/onboarding");
  const companyIds = [...new Set(memberships.map((item) => item.company_id))];

  const { data: companyData, error: companiesError } = await supabase
    .from("companies")
    .select("id, legal_name, trade_name")
    .in("id", companyIds)
    .order("legal_name");

  if (companiesError) {
    return <main className="mx-auto w-full max-w-5xl px-4 py-10"><p role="alert" className="rounded-lg border border-[#E7CACA] bg-[#FAF0F0] p-4 text-[#963F3F]">{t("errors.companies")}</p></main>;
  }

  const companies = (companyData ?? []) as CompanyRow[];
  if (companies.length === 0) redirect("/onboarding");

  let selectedCompanyId: string | null = null;
  if (params.company) {
    selectedCompanyId = companyIds.includes(params.company) ? params.company : null;
  } else if (companies.length === 1) {
    selectedCompanyId = companies[0].id;
  }

  const currentError = params.error ? errorMessages[params.error] ?? null : null;
  const currentSuccess = params.success ? successMessages[params.success] ?? null : null;



  if (!selectedCompanyId) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-sm font-semibold  text-[var(--pg-accent)]">{t("eyebrow")}</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--pg-text)]">{t("title")}</h1><p className="mt-2 text-[var(--pg-text-muted)]">{t("selectCompany")}</p></div>
          <Link href="/dashboard" className={SECONDARY_BUTTON_CLASS}>{t("dashboard")}</Link>
        </header>
        {params.company && <p role="alert" className="mb-5 rounded-lg border border-[#E7CACA] bg-[#FAF0F0] p-4 text-[#963F3F]">{t("companyNotAccessible")}</p>}
        {currentError && <p role="alert" className="mb-5 rounded-lg border border-[#E7CACA] bg-[#FAF0F0] p-4 text-[#963F3F]">{currentError}</p>}
        {currentSuccess && <p role="status" className="mb-5 rounded-lg border border-[#D2E2D7] bg-[#EEF5F0] p-4 text-[#285C45]">{currentSuccess}</p>}
        {params.success === "invited-link" && <InvitationLinkReveal />}
        <section className="rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-6">
          <h2 className="text-lg font-semibold text-[var(--pg-text)]">{t("myCompanies")}</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {companies.map((company) => (
              <a key={company.id} href={`/dashboard/membres?company=${encodeURIComponent(company.id)}`} className="rounded-lg border border-[var(--pg-border)] p-4 hover:border-[var(--pg-accent)] hover:bg-[var(--pg-surface-subtle)]">
                <span className="block font-semibold text-[var(--pg-text)]">{company.trade_name || company.legal_name}</span>
                <span className="mt-1 block text-sm text-[var(--pg-text-muted)]">{company.legal_name}</span>
                <span className="mt-3 inline-block text-sm font-semibold text-[var(--pg-accent)]">{t("manageMembers")} →</span>
              </a>
            ))}
          </div>
        </section>
      </main>
    );
  }

  const company = companies.find((item) => item.id === selectedCompanyId);
  const membership = memberships.find((item) => item.company_id === selectedCompanyId);
  if (!company || !membership) redirect("/dashboard");

  const actorRole = String(membership.role_code);
  const invitationRoles = invitationRolesForActor(actorRole);
  const canInvite = invitationRoles.length > 0;
  const { data: memberData, error: membersError } = await supabase.rpc("list_company_members", {
    p_company_id: selectedCompanyId,
  });
  if (membersError) {
    console.error("Company member list failed:", { code: membersError.code });
  }
  let members = (memberData ?? []) as CompanyMember[];
  if (!membersError) {
    const { data: invitationMetadata, error: invitationMetadataError } = await supabase.rpc(
      "list_company_invitation_metadata",
      { p_company_id: selectedCompanyId },
    );
    if (invitationMetadataError) {
      console.error("Invitation metadata list failed:", { code: invitationMetadataError.code });
    } else {
      const metadataByMembership = new Map<string, InvitationMetadata>(
        ((invitationMetadata ?? []) as InvitationMetadata[]).map((item) => [item.membership_id, item] as const),
      );
      members = members.map((member) => ({
        ...member,
        ...(metadataByMembership.get(member.membership_id) ?? {
          email_sent_at: null,
          accepted_at: null,
          expires_at: null,
        }),
      }));
    }
  }
  const memberListError = membersError
    ? membersError.code === "42501"
      ? t("errors.listPermission")
      : t("errors.listFailed")
    : null;
  const companyQuery = `?company=${encodeURIComponent(selectedCompanyId)}`;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold  text-[var(--pg-accent)]">{t("eyebrow")}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--pg-text)]">{t("title")}</h1>
          <p className="mt-2 text-[var(--pg-text-muted)]">{company.trade_name || company.legal_name}<span className="mx-2 text-[var(--pg-text-muted)]">/</span>{t("subtitle")}</p>
          <p className="mt-1 text-sm text-[var(--pg-text-muted)]">{t("yourRole")}: {roleLabel(actorRole, roleLabels)}</p>
        </div>
        <nav aria-label={t("moduleNavigation")} className="flex flex-wrap gap-2">
          <Link href="/dashboard" className={SECONDARY_BUTTON_CLASS}>{t("dashboard")}</Link>
          <a href={`/dashboard/clients${companyQuery}`} className={SECONDARY_BUTTON_CLASS}>{t("customers")}</a>
          <a href={`/dashboard/fournisseurs${companyQuery}`} className={SECONDARY_BUTTON_CLASS}>{t("suppliers")}</a>
          {companies.length > 1 && <Link href="/dashboard/membres" className={SECONDARY_BUTTON_CLASS}>{t("changeCompany")}</Link>}
        </nav>
      </header>

      {currentError && <p role="alert" className="mb-5 rounded-lg border border-[#E7CACA] bg-[#FAF0F0] p-4 text-[#963F3F]">{currentError}</p>}
      {currentSuccess && <p role="status" className="mb-5 rounded-lg border border-[#D2E2D7] bg-[#EEF5F0] p-4 text-[#285C45]">{currentSuccess}</p>}
      {params.success === "invited-link" && <InvitationLinkReveal />}

      {canInvite && (
        <section className="mb-8 rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)] p-5 sm:p-6">
          <div className="mb-5"><h2 className="text-xl font-semibold text-[var(--pg-text)]">{t("inviteExistingAccount")}</h2><p className="mt-1 max-w-3xl text-sm text-[var(--pg-text-muted)]">{t("inviteDescription")}</p></div>
          <form action={inviteCompanyMember} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input type="hidden" name="company_id" value={selectedCompanyId} />
            <label className="text-sm font-medium text-[var(--pg-text)]">{t("emailRequired")}<input className={INPUT_CLASS} name="email" type="email" required maxLength={254} autoComplete="email" placeholder={t("emailPlaceholder")} /></label>
            <label className="text-sm font-medium text-[var(--pg-text)]">{t("roleRequired")}<select className={INPUT_CLASS} name="role_code" required defaultValue="employee">{invitationRoles.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}</select></label>
            <div className="flex items-end"><button type="submit" className={BUTTON_CLASS}>{t("createInvitation")}</button></div>
          </form>
          {actorRole === "owner" && <p className="mt-4 text-xs text-[var(--pg-text-muted)]">{t("privilegedRolesNotice")}</p>}
          <p className="mt-2 text-xs text-[var(--pg-text-muted)]">{t("invitationDeliveryNotice")}</p>
        </section>
      )}

      <section className="overflow-hidden rounded-lg border border-[var(--pg-border)] bg-[var(--pg-surface)]">
        <div className="border-b border-[var(--pg-border)] p-5 sm:p-6"><h2 className="text-xl font-semibold text-[var(--pg-text)]">{t("membersTitle")}</h2><p className="mt-1 text-sm text-[var(--pg-text-muted)]">{t("membersDescription")}</p></div>
        {memberListError ? (
          <p role="alert" className="m-5 rounded-lg border border-[#EADFC0] bg-[#F8F4EA] p-4 text-[#76571F]">{memberListError}</p>
        ) : members.length === 0 ? (
          <div className="p-10 text-center"><p className="font-semibold text-[var(--pg-text)]">{t("emptyTitle")}</p><p className="mt-1 text-sm text-[var(--pg-text-muted)]">{t("emptyDescription")}</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead className="bg-[var(--pg-surface-subtle)] text-xs  text-[var(--pg-text-muted)]"><tr><th className="px-5 py-3 font-semibold">{t("columns.member")}</th><th className="px-5 py-3 font-semibold">{t("columns.role")}</th><th className="px-5 py-3 font-semibold">{t("columns.status")}</th><th className="px-5 py-3 font-semibold">{t("columns.addedAt")}</th><th className="px-5 py-3 font-semibold">{t("columns.action")}</th></tr></thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.membership_id} className="border-t border-[var(--pg-border)] align-top hover:bg-[var(--pg-surface-subtle)]">
                    <td className="px-5 py-4"><p className="font-semibold text-[var(--pg-text)]">{member.full_name || member.email || t("polygestUser")}</p><p className="mt-1 text-xs text-[var(--pg-text-muted)]">{member.email || t("userId", { id: member.user_id })}</p></td>
                    <td className="px-5 py-4 text-[var(--pg-text)]">{roleLabel(member.role_code, roleLabels)}</td>
                    <td className="px-5 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(member.status)}`}>{statusLabel(member.status, member.accepted_at, statusLabels)}</span></td>
                    <td className="px-5 py-4 text-[var(--pg-text-muted)]">{new Intl.DateTimeFormat(locale === "en" ? "en-US" : "fr-FR", { dateStyle: "medium" }).format(new Date(member.created_at))}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col items-start gap-2">
                        {canActivateMember(actorRole) && member.status === "invited" && member.accepted_at && (
                          <form action={activateCompanyMember}>
                            <input type="hidden" name="company_id" value={selectedCompanyId} />
                            <input type="hidden" name="membership_id" value={member.membership_id} />
                            <button type="submit" className="text-sm font-semibold text-[var(--pg-accent)] underline decoration-[var(--pg-border)] underline-offset-4 hover:text-[var(--pg-accent-hover)]">{t("activateAccess")}</button>
                          </form>
                        )}
                        {member.status === "invited" && !member.accepted_at && (actorRole === "owner" || member.invited_by === user.id) && (
                          <form action={resendCompanyMemberInvitation}>
                            <input type="hidden" name="company_id" value={selectedCompanyId} />
                            <input type="hidden" name="membership_id" value={member.membership_id} />
                            <button type="submit" className="text-sm font-semibold text-[var(--pg-text)] underline decoration-[var(--pg-border)] underline-offset-4 hover:text-[var(--pg-text)]">{t("resendInvitation")}</button>
                          </form>
                        )}
                        {member.status === "invited" && member.accepted_at && (
                          <span className="text-xs text-[var(--pg-text-muted)]">{t("confirmedOwnerActivation")}</span>
                        )}
                        {member.status !== "invited" && <span className="text-xs text-[var(--pg-text-muted)]">{t("noAction")}</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <footer className="mt-8 text-sm text-[var(--pg-text-muted)]">{t("securityFooter")}</footer>
    </main>
  );
}