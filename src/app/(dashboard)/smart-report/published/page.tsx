import type { Metadata } from "next";

import { PublishedReports } from "@/components/smart-report/report-pages";

export const metadata: Metadata = { title: "Published reports" };

export default function Page() {
  return <PublishedReports />;
}
