import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CampaignDetail } from "@/components/dashboard/campaign-detail";
import { readCampaign, tryCampaigns } from "@/lib/campaigns/server";

type Props = { params: Promise<{ id: string }> };

// A campaign that isn't built yet is read when opened, so it can wait.
export const instant = false;

/* The newest campaigns are built ahead of time, the rest when first opened.
   Cache Components needs at least one here, even if the API is away. */
export async function generateStaticParams() {
  const found = await tryCampaigns({ per_page: 12 });
  return found?.list.length
    ? found.list.map((c) => ({ id: c.id }))
    : [{ id: "none" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await readCampaign((await params).id).catch(() => null);
  return c
    ? { title: c.title, description: c.excerpt.slice(0, 160) }
    : { title: "Campaign" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const campaign = await readCampaign(id);
  if (!campaign) notFound();

  // Others in the same category first, then the newest.
  const all = (await tryCampaigns({ per_page: 12 }))?.list ?? [];
  const others = all.filter((c) => c.id !== campaign.id);
  const same = others.filter((c) => c.category === campaign.category);
  const related = [...new Set([...same, ...others])].slice(0, 3);

  return <CampaignDetail campaign={campaign} related={related} />;
}
