import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { isInvoiceModuleEnabled, isProjectsModuleEnabled } from "@/lib/features";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      invoicesEnabled={isInvoiceModuleEnabled()}
      projectsEnabled={isProjectsModuleEnabled()}
    >
      {children}
    </DashboardShell>
  );
}
