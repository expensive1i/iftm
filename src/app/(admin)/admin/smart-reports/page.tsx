import type { Metadata } from "next";

import { SmartReportsPage } from "@/components/admin/pages/smart-reports";

export const metadata: Metadata = { title: "Smart reports" };

export default function Page() {
  return <SmartReportsPage />;
}
