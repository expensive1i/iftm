import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/shell";
import { RequireSession } from "@/components/auth/require-session";
import { THEME_SCRIPT } from "@/lib/dashboard/theme-script";

// The admin shares the dashboard's colours, light and dark.
import "../(dashboard)/dashboard.css";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

// These pages wait for the session in the browser (see RequireSession), so
// Next can't check them for instant navigation.
export const instant = false;

/*
 * The admin area (/admin/…): its own frame, in the dashboard's look.
 * Only the team gets in (super admins, country admins and moderators).
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <RequireSession staff>
        <AdminShell>{children}</AdminShell>
      </RequireSession>
    </>
  );
}
