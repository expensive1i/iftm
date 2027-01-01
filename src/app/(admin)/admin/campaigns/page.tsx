import type { Metadata } from "next";

import { CampaignsAdminPage } from "@/components/admin/pages/campaigns";

export const metadata: Metadata = { title: "Campaigns" };

export default function Page() {
  return <CampaignsAdminPage />;
}
