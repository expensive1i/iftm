import type { Metadata } from "next";

import { ProfileReportsPage } from "@/components/dashboard/profile";

export const metadata: Metadata = { title: "My posts" };

export default function Page() {
  return <ProfileReportsPage />;
}
