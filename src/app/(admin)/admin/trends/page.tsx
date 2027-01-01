import type { Metadata } from "next";

import { TrendsAdminPage } from "@/components/admin/pages/trends";

export const metadata: Metadata = { title: "Trends & topics" };

export default function Page() {
  return <TrendsAdminPage />;
}
