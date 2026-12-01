import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CampaignDetail } from "@/components/dashboard/campaign-detail";
import { campaignById, campaigns } from "@/lib/dashboard/campaigns";

/* Every sample campaign is built ahead of time (Cache Components needs at
   least one param here). */
export function generateStaticParams() {
  return campaigns.map((c) => ({ id: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return { title: campaignById(id)?.title ?? "Campaign" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = campaignById(id);
  if (!campaign) notFound();
  return <CampaignDetail campaign={campaign} />;
}
