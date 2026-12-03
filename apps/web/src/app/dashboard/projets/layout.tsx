import type { ReactNode } from "react";
import { assertProjectsEnabled } from "./guard";

export default function ProjectsLayout({ children }: { children: ReactNode }) {
  assertProjectsEnabled();
  return children;
}
