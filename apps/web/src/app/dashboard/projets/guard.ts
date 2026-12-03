import { notFound } from "next/navigation";
import { isProjectsModuleEnabled } from "@/lib/features";

/** Stops any Projets route or server action while the module is disabled. */
export function assertProjectsEnabled(): void {
  if (!isProjectsModuleEnabled()) notFound();
}
