import type { Metadata } from "next";

import { AnalyticsAdminPage } from "@/components/admin/pages/analytics";

export const metadata: Metadata = { title: "Analytics" };

export default function Page() {
  return <AnalyticsAdminPage />;
}
