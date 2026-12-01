import type { Metadata } from "next";

import { CreateCampaignPage } from "@/components/dashboard/create-campaign-page";

export const metadata: Metadata = { title: "New campaign" };

export default function Page() {
  return <CreateCampaignPage />;
}
