import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import {
  call,
  getCampaign,
  getHomePage,
  listCampaigns,
  listCategories,
  type ListCampaignsData,
  type Result,
} from "@/lib/api";
import { toCampaign, type LiveCampaign } from "@/lib/campaigns/live";

/*
 * Campaigns read on the server and kept for about a minute, so public pages
 * open with them already there and the API isn't asked on every visit.
 * Nothing here is personal: what you liked or saved is read in the browser.
 *
 * The cached readers throw when the API doesn't answer, so a failure is
 * never kept.
 */
export type CampaignQuery = NonNullable<ListCampaignsData["query"]>;
export type CampaignList = { list: LiveCampaign[]; total: number };

function must<T>(r: Result<T>) {
  if (!r.ok) throw new Error(`API ${r.status}: ${r.message}`);
  return r.body;
}

export async function readCampaigns(q: CampaignQuery): Promise<CampaignList> {
  "use cache";
  cacheLife("minutes");
  cacheTag("campaigns");
  const { data, meta } = must(await call(listCampaigns({ query: q })));
  return { list: data.map(toCampaign), total: meta.total };
}

/** The campaigns, or null when the API can't be reached. */
export const tryCampaigns = (q: CampaignQuery) =>
  readCampaigns(q).catch(() => null);

/** One campaign by its address; null when there isn't one. */
export async function readCampaign(id: string): Promise<LiveCampaign | null> {
  "use cache";
  cacheLife("minutes");
  // What the API accepts as an address; anything else can't be one.
  if (!/^[A-Za-z0-9-]{1,64}$/.test(id)) return null;
  const r = await call(getCampaign({ path: { id } }));
  if (!r.ok && [404, 422].includes(r.status)) return null;
  return toCampaign(must(r).data);
}

/** The campaigns picked for the home page. */
export async function readHomeCampaigns(): Promise<LiveCampaign[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("campaigns");
  const { data } = must(await call(getHomePage()));
  return data.campaigns
    .map(toCampaign)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type Option = { id: number; name: string };

export async function readCategories(): Promise<Option[]> {
  "use cache";
  cacheLife("hours");
  const { data } = must(
    await call(listCategories({ query: { type: "campaign" } })),
  );
  return data.map((c) => ({ id: c.id, name: c.name.trim() }));
}
