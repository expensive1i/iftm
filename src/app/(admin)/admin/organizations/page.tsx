import type { Metadata } from "next";

import { OrganizationsAdminPage } from "@/components/admin/pages/organizations";

export const metadata: Metadata = { title: "Organizations" };

export default function Page() {
  return <OrganizationsAdminPage />;
}
