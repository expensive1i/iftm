import type { Metadata } from "next";

import { TeamPage } from "@/components/admin/pages/team";

export const metadata: Metadata = { title: "Admin team" };

export default function Page() {
  return <TeamPage />;
}
