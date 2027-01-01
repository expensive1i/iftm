import type { Metadata } from "next";

import { CampaignsPage } from "@/components/dashboard/campaigns-page";
import { readCategories, tryCampaigns } from "@/lib/campaigns/server";

export const metadata: Metadata = {
  title: "Campaigns",
  description:
    "Citizens tracking public projects, from boreholes to classrooms.",
};

/* If the API doesn't answer, the page still opens and loads in the browser. */
export default async function Page() {
  const [first, categories] = await Promise.all([
    tryCampaigns({ per_page: 12 }),
    readCategories().catch(() => []),
  ]);
  return <CampaignsPage first={first} categories={categories} />;
}
