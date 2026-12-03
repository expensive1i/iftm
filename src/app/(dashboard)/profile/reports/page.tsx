import type { Metadata } from "next";

import { ProfileReportsPage } from "@/components/dashboard/profile";

export const metadata: Metadata = { title: "My reports" };

export default function Page() {
  return <ProfileReportsPage />;
}
