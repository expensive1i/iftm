import type { Metadata } from "next";

import { GroupsAdminPage } from "@/components/admin/pages/groups";

export const metadata: Metadata = { title: "Groups" };

export default function Page() {
  return <GroupsAdminPage />;
}
