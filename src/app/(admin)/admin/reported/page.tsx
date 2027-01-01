import type { Metadata } from "next";

import { ReportedPage } from "@/components/admin/pages/reported";

export const metadata: Metadata = { title: "Reported content" };

export default function Page() {
  return <ReportedPage />;
}
