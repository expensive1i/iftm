import type { Metadata } from "next";

import { CreateCampaignPage } from "@/components/dashboard/create-campaign-page";
import { readCategories } from "@/lib/campaigns/server";

export const metadata: Metadata = { title: "New campaign" };

export default async function Page() {
  const categories = await readCategories().catch(() => []);
  return <CreateCampaignPage categories={categories} />;
}
