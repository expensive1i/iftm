import type { Metadata } from "next";

import { ReportedMessagesPage } from "@/components/admin/pages/messages";

export const metadata: Metadata = { title: "Reported messages" };

export default function Page() {
  return <ReportedMessagesPage />;
}
