"use client";

import Link from "next/link";
import { Button, ButtonLink } from "@/components/dashboard/kit/button";
import { useState } from "react";

import { FilterPill, FilterPills } from "@/components/dashboard/filter-pills";
import {
  CampaignCard,
  CampaignGrid,
} from "@/components/dashboard/campaign-card";
import { Empty, PageGrid, PageIntro, Toolbar } from "@/components/dashboard/ui";
import { PlusIcon } from "@/components/icons";
import { useCampaigns, type CampaignQuery } from "@/hooks/use-campaigns";
import { useDebounced } from "@/hooks/use-debounced";
import { useCategories } from "@/hooks/use-categories";
import { usePlaces } from "@/hooks/use-places";
import { countries } from "@/lib/analytics/countries";
import { useSession } from "@/lib/auth/session";
import { statusId, type LiveCampaign } from "@/lib/campaigns/live";
import { STATUSES } from "@/lib/dashboard/campaigns";
import { takePendingSearch } from "@/lib/dashboard/search";
import { cn } from "@/lib/utils";

/** Status colours, as dots in the Status filter. */
const STATUS_DOTS: Record<string, string> = {
  Ongoing: "bg-amber-500",
  Completed: "bg-emerald-500",
  Stopped: "bg-foreground/40",
  Flagged: "bg-primary",
  "Not started": "bg-sky-500",
};

/*
 * Campaigns: a header with New campaign; the search; under it a slim row
 * of filter pills (all or yours, status, country, state, category), each
 * turning red with an × once chosen; then the count and the campaigns
 * across the full width, three to a row, twelve at a time.
 *
 * The server reads the first twelve; searching and filtering ask the API.
 */
const COUNTRIES = countries.map((c) => c.name);
const NIGERIA = 1;
/** The starting list: the server reads this same query (see the page). */
const FIRST: CampaignQuery = { per_page: 12 };

export function CampaignsPage({
  first,
  categories: given,
}: {
  first: { list: LiveCampaign[]; total: number } | null;
  categories: { id: number; name: string }[];
}) {
  const categories = useCategories(given);
  const session = useSession();
  const me = session.status === "in" ? session.user : null;
  const [mine, setMine] = useState(false);
  // Starts with whatever was searched in the top bar ("See all results").
  const [q, setQ] = useState(takePendingSearch);
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const term = useDebounced(q.trim());

  const countryId = countries.find((c) => c.name === country)?.id;
  const { states } = usePlaces(countryId ?? NIGERIA);
  const found = useCampaigns(
    {
      ...FIRST,
      s: term || undefined,
      user_id: mine ? me?.id : undefined,
      status: statusId(status),
      country_id: countryId,
      state_id:
        Number(states.find((x) => x.label === state)?.value) || undefined,
      category_id: categories.find((x) => x.name === category)?.id,
    },
    first,
  );
  const { list, total } = found;

  const active = [mine, status, country, state, category].filter(
    Boolean,
  ).length;

  return (
    <PageGrid
      top={
        <>
          <PageIntro
            title="Campaigns"
            description="Citizens tracking public projects, from boreholes to classrooms."
            action={
              <ButtonLink
                href="/campaigns/new"
                block
                className="sm:h-9 sm:w-auto"
              >
                <PlusIcon className="size-4" />
                <span className="hidden sm:inline">New campaign</span>
                <span className="sm:hidden">Create new campaign</span>
              </ButtonLink>
            }
          />

          <Toolbar
            filterCount={active}
            value={q}
            onChange={setQ}
            placeholder="Search by title"
          >
            <FilterPills
              active={active}
              onClear={() => {
                setMine(false);
                setStatus("");
                setCategory("");
                setCountry("");
                setState("");
              }}
            >
              {me && (
                <FilterPill
                  label="All campaigns"
                  allLabel="All campaigns"
                  value={mine ? "My campaigns" : ""}
                  onChange={(v) => setMine(v === "My campaigns")}
                  options={["My campaigns"]}
                />
              )}
              <FilterPill
                label="Status"
                allLabel="Any status"
                value={status}
                onChange={setStatus}
                options={STATUSES}
                dots={STATUS_DOTS}
              />
              <FilterPill
                label="Country"
                allLabel="Any country"
                value={country}
                onChange={(v) => {
                  setCountry(v);
                  setState("");
                }}
                options={COUNTRIES}
              />
              <FilterPill
                label="State"
                allLabel="Any state"
                value={state}
                onChange={setState}
                options={states.map((x) => x.label)}
              />
              <FilterPill
                label="Category"
                allLabel="Any category"
                value={category}
                onChange={setCategory}
                options={categories.map((x) => x.name)}
              />
            </FilterPills>
          </Toolbar>
        </>
      }
    >
      <p className="text-sm text-muted" aria-live="polite">
        <span className="font-semibold text-foreground">{total}</span>{" "}
        {total === 1 ? "campaign" : "campaigns"}
        {mine && " · yours"}
        {status && ` · ${status}`}
        {category && ` · ${category}`}
        {country && ` · ${country}`}
        {state && ` · ${state}`}
        {term && ` · “${term}”`}
      </p>

      {list.length > 0 ? (
        <>
          <div
            aria-busy={found.loading}
            className={cn("transition-opacity", found.loading && "opacity-50")}
          >
            <CampaignGrid three>
              {list.map((c) => (
                <CampaignCard key={c.id} campaign={c} />
              ))}
            </CampaignGrid>
          </div>
          {found.more && !found.loading && (
            <div className="pt-2 text-center">
              <Button
                variant="outline"
                disabled={found.adding}
                onClick={() => void found.more?.()}
              >
                {found.adding ? "Loading…" : "Show more"}
              </Button>
            </div>
          )}
        </>
      ) : found.loading ? (
        <Empty title="Loading campaigns…" />
      ) : found.problem ? (
        <Empty title={found.problem}>
          <Button size="md" onClick={found.retry}>
            Try again
          </Button>
        </Empty>
      ) : (
        <Empty title="No campaigns match">
          Try other filters, or{" "}
          <Link href="/campaigns/new" className="font-semibold text-primary">
            start one
          </Link>
          .
        </Empty>
      )}
    </PageGrid>
  );
}
