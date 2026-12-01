import type { ReactNode } from "react";

import { DashboardShell } from "@/components/dashboard/shell";

import "./dashboard.css";

/* Set the saved theme on <html> before the page paints, so dark mode
   never flashes light first. */
const THEME_SCRIPT = `try{if(localStorage.getItem("ftm.theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

/*
 * The signed-in area (feed, profile, …): its own frame instead of the
 * public site's header and footer.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <DashboardShell>{children}</DashboardShell>
    </>
  );
}
