"use client";

import { mapPage, usePages } from "@/hooks/use-pages";
import { call, listCampaigns, type ListCampaignsData } from "@/lib/api";
import { toCampaign, type LiveCampaign } from "@/lib/campaigns/live";

export type CampaignQuery = NonNullable<ListCampaignsData["query"]>;

const load = async (query: CampaignQuery) =>
  mapPage(
    await call(listCampaigns({ query }), "We couldn’t load the campaigns."),
    toCampaign,
  );

/** Campaigns from the API for these filters (see use-pages). */
export const useCampaigns = (
  query: CampaignQuery | null,
  first?: { list: LiveCampaign[]; total: number } | null,
) => usePages(load, query, first);
