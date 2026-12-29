import type { ReactNode } from "react";

import { RequireSession } from "@/components/auth/require-session";
import { DashboardShell } from "@/components/dashboard/shell";
import { THEME_SCRIPT } from "@/lib/dashboard/theme-script";

import "./dashboard.css";

// These pages wait for the session in the browser (see RequireSession), so
// Next can't check them for instant navigation.
export const instant = false;

/*
 * The signed-in area (feed, profile, …): its own frame instead of the
 * public site's header and footer. Campaigns can be read without an
 * account; the rest asks people to log in first.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <RequireSession>
        <DashboardShell>{children}</DashboardShell>
      </RequireSession>
    </>
  );
}
