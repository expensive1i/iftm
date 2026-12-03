"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { FilterPill, FilterPills } from "@/components/dashboard/filter-pills";
import {
  CampaignCard,
  CampaignGrid,
} from "@/components/dashboard/campaign-card";
import { Empty, PageGrid, PageIntro, Toolbar } from "@/components/dashboard/ui";
import { PlusIcon } from "@/components/icons";
import {
  CATEGORIES,
  STATES,
  STATUSES,
  campaigns,
  myCampaigns,
} from "@/lib/dashboard/campaigns";
import { takePendingSearch } from "@/lib/dashboard/search";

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
 * of filter pills (all or yours, status, state with the busiest first,
 * category), each turning red with an × once chosen; then
 * the count and the campaigns across the full width, three to a row.
 */

export function CampaignsPage() {
  const [mine, setMine] = useState(false);
  // Starts with whatever was searched in the top bar ("See all results").
  const [q, setQ] = useState(takePendingSearch);
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");

  const list = useMemo(() => {
    const base = mine ? myCampaigns : campaigns;
    const term = q.trim().toLowerCase();
    return base.filter(
      (c) =>
        (!status || c.status === status) &&
        (!category || c.category === category) &&
        (!state || c.state === state) &&
        (!term ||
          `${c.title} ${c.excerpt} ${c.state} ${c.lga}`
            .toLowerCase()
            .includes(term)),
    );
  }, [mine, q, status, category, state]);

  // Every state, the ones with the most campaigns first.
  const counts = stateCounts();
  const statesByActivity = [...STATES].sort(
    (a, b) => (counts[b] ?? 0) - (counts[a] ?? 0),
  );

  const active = [mine, status, category, state].filter(Boolean).length;

  return (
    <PageGrid
      top={
        <>
          <PageIntro
            title="Campaigns"
            description="Citizens tracking public projects, from boreholes to classrooms."
            action={
              <Link
                href="/campaigns/new"
                className="flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-[0.8125rem] font-semibold whitespace-nowrap text-white transition-colors hover:bg-primary-hover sm:inline-flex sm:h-9 sm:w-auto"
              >
                <PlusIcon className="size-4" />
                <span className="hidden sm:inline">New campaign</span>
                <span className="sm:hidden">Create new campaign</span>
              </Link>
            }
          />

          <Toolbar
            filterCount={active}
            value={q}
            onChange={setQ}
            placeholder="Search by title, state or LGA"
          >
            <FilterPills
              active={active}
              onClear={() => {
                setMine(false);
                setStatus("");
                setCategory("");
                setState("");
              }}
            >
              <FilterPill
                label="All campaigns"
                allLabel="All campaigns"
                value={mine ? "My campaigns" : ""}
                onChange={(v) => setMine(v === "My campaigns")}
                options={["My campaigns"]}
              />
              <FilterPill
                label="Status"
                allLabel="Any status"
                value={status}
                onChange={setStatus}
                options={STATUSES}
                dots={STATUS_DOTS}
              />
              <FilterPill
                label="State"
                allLabel="Any state"
                value={state}
                onChange={setState}
                options={statesByActivity}
              />
              <FilterPill
                label="Category"
                allLabel="Any category"
                value={category}
                onChange={setCategory}
                options={CATEGORIES}
              />
            </FilterPills>
          </Toolbar>
        </>
      }
    >
      <p className="text-sm text-muted">
        <span className="font-semibold text-foreground">{list.length}</span>{" "}
        {list.length === 1 ? "campaign" : "campaigns"}
        {mine && " · yours"}
        {status && ` · ${status}`}
        {category && ` · ${category}`}
        {state && ` · ${state}`}
        {q.trim() && ` · “${q.trim()}”`}
      </p>

      {list.length > 0 ? (
        <CampaignGrid three>
          {list.map((c) => (
            <CampaignCard key={c.id} campaign={c} />
          ))}
        </CampaignGrid>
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

function stateCounts() {
  return campaigns.reduce<Record<string, number>>((m, c) => {
    m[c.state] = (m[c.state] ?? 0) + 1;
    return m;
  }, {});
}
