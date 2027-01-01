import { cacheLife } from "next/cache";

import {
  call,
  getDataCampaignSummary,
  listCampaigns,
  type Campaign as ApiCampaign,
  type Result,
} from "@/lib/api";
import { titleCase } from "@/lib/utils";

/*
 * Analytics data from the platform's API, read on the server
 * and cached for a few minutes (`use cache`, "minutes" profile), so visitors
 * never wait on the platform and it is not called on every page view.
 *
 * Only campaign-level fields are kept: no author or other personal details
 * leave this file.
 *
 *   /api/v1/data/campaign-summary?country_id=  totals for one country
 *   /api/v1/campaigns?country_id=&page=        the campaigns, 100 a page
 */

const MAX_PAGES = 10; // up to 1,000 campaigns per country

export type Campaign = {
  id: number;
  countryId: number;
  title: string;
  state: string | null;
  createdAt: string;
  currency: string;
  hasBudget: boolean;
  budget: number;
  spent: number;
  views: number;
  likes: number;
  comments: number;
  link: string;
};

export type Summary = {
  campaigns: number;
  budget: number;
  spent: number;
  withBudget: number;
};

export type CountryAnalytics = {
  countryId: number;
  summary: Summary;
  campaigns: Campaign[];
  fetchedAt: string;
};

export type Overview = {
  /** Campaign count per country id (countries with none are left out). */
  counts: Record<number, number>;
  total: number;
  fetchedAt: string;
};

function must<T>(r: Result<T>) {
  if (!r.ok) throw new Error(`API ${r.status}: ${r.message}`);
  return r.body;
}

function toCampaign(c: ApiCampaign): Campaign {
  return {
    id: c.id,
    countryId: c.country_id ?? 0,
    title: c.title.trim(),
    state: c.state ? titleCase(c.state.state_name) : null,
    createdAt: c.created_at ?? "",
    currency: c.currency ?? c.country?.currency ?? "",
    hasBudget: c.has_budget,
    budget: c.project_budget ?? 0,
    spent: c.budget_spent ?? 0,
    views: c.view_count,
    likes: c.likes_count,
    comments: c.comments_count,
    link: `/campaigns/${c.public_id}`,
  };
}

async function allCampaigns(countryId?: number): Promise<Campaign[]> {
  const read = async (page: number) =>
    must(
      await call(
        listCampaigns({
          query: { country_id: countryId, page, per_page: 100 },
        }),
      ),
    );
  const first = await read(1);
  const last = Math.min(first.meta.last_page, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, last - 1) }, (_, i) => read(i + 2)),
  );
  return [first, ...rest].flatMap((p) => p.data).map(toCampaign);
}

/** Totals and campaigns for one country. */
export async function getCountryAnalytics(
  countryId: number,
): Promise<CountryAnalytics> {
  "use cache";
  cacheLife("minutes");

  const [summary, campaigns] = await Promise.all([
    call(getDataCampaignSummary({ query: { country_id: countryId } })).then(
      (r) => must(r).data,
    ),
    allCampaigns(countryId),
  ]);
  return {
    countryId,
    summary: {
      campaigns: summary.campaigns_count,
      budget: summary.total_budget,
      spent: summary.total_budget_spent,
      withBudget: summary.has_budget_count,
    },
    campaigns: campaigns.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    fetchedAt: new Date().toISOString(),
  };
}

/** How many campaigns each country has (for the map and the picker). */
export async function getOverview(): Promise<Overview> {
  "use cache";
  cacheLife("minutes");

  const campaigns = await allCampaigns();
  const counts: Record<number, number> = {};
  for (const c of campaigns)
    counts[c.countryId] = (counts[c.countryId] ?? 0) + 1;
  return {
    counts,
    total: campaigns.length,
    fetchedAt: new Date().toISOString(),
  };
}
