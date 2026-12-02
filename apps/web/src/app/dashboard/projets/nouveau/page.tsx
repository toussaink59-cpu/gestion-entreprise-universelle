import Link from "next/link";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { ProjectCompanyChooser } from "../company-chooser";
import { ProjectForm } from "../project-form";
import { getProjectWorkspace } from "../workspace";

export const instant = false;

type Props = { searchParams: Promise<{ company?: string }> };

export default async function NewProjectPage({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const t = await getTranslations("Projects.Form");
  const tl = await getTranslations("Projects.List");
  const te = await getTranslations("Projects.Errors");
  const workspace = await getProjectWorkspace(params.company);

  if (workspace.status === "choose") {
    return <ProjectCompanyChooser companies={workspace.companies} labels={{ title: tl("selectCompanyTitle"), description: tl("selectCompanyDescription"), open: tl("openCompany"), back: tl("backDashboard") }} />;
  }
  if (workspace.status !== "ready") {
    const message = workspace.status === "error" || workspace.status === "denied" || workspace.status === "unavailable" ? workspace.message : te("loadFailed");
    return <main className="mx-auto w-full max-w-5xl px-4 py-10"><PageHeader eyebrow={t("eyebrow")} title={t("title")} /><p role="alert" className="rounded-md border border-[var(--pg-border)] bg-[var(--pg-surface)] p-4 text-sm">{message}</p><Link href="/dashboard" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-[var(--pg-accent)]">{tl("backDashboard")}</Link></main>;
  }
  if (!workspace.canCreate) {
    return <main className="mx-auto w-full max-w-5xl px-4 py-10"><PageHeader eyebrow={t("eyebrow")} title={t("title")} /><p role="alert" className="rounded-md border border-[var(--pg-border)] bg-[var(--pg-surface)] p-4 text-sm">{te("createDenied")}</p><Link href={"/dashboard/projets?company=" + encodeURIComponent(workspace.company.id)} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-[var(--pg-accent)]">{tl("backDashboard")}</Link></main>;
  }

  const companyName = workspace.company.trade_name || workspace.company.legal_name;
  const cancelHref = "/dashboard/projets?company=" + encodeURIComponent(workspace.company.id);
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <ProjectForm
        companyId={workspace.company.id}
        companyName={companyName}
        availableProjectTypes={workspace.availableProjectTypes}
        cancelHref={cancelHref}
      />
    </main>
  );
}