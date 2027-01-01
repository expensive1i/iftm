import type { Metadata } from "next";

import { MyReports } from "@/components/smart-report/report-pages";

export const metadata: Metadata = { title: "My reports" };

export default function Page() {
  return <MyReports />;
}
