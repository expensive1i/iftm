import type { Metadata } from "next";

import { ActivityPage } from "@/components/admin/pages/activity";

export const metadata: Metadata = { title: "Admin activity" };

export default function Page() {
  return <ActivityPage />;
}
