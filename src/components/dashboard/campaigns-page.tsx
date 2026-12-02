"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import {
  CampaignCard,
  CampaignGrid,
} from "@/components/dashboard/campaign-card";
import {
  Empty,
  ExpandingSearch,
  FilterSelect,
  MobileFilters,
  FiltersHead,
  Labelled,
  PageGrid,
  PageIntro,
  Panel,
} from "@/components/dashboard/ui";
import { PlusIcon } from "@/components/icons";
import {
  CATEGORIES,
  STATUSES,
  campaigns,
  myCampaigns,
  type CampaignStatus,
} from "@/lib/dashboard/campaigns";
import { cn } from "@/lib/utils";

/*
 * Campaigns: a header with a search (grows when clicked) and New
 * campaign; the campaigns with a count; and in the side column a Filters
 * card (all or yours, category, status with counts) and the most active
 * states. On the side, how many campaigns are in each status (click one
 * to filter) and the states with the most campaigns.
 */

const DOT: Record<CampaignStatus, string> = {
  Ongoing: "bg-amber-500",
  Completed: "bg-emerald-600",
  Stopped: "bg-primary",
  Flagged: "bg-[#FF6B73]",
  "Not started": "bg-foreground/30",
};

export function CampaignsPage() {
  const [view, setView] = useState(""); // "" = all, or "My campaigns"
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");

  const list = useMemo(() => {
    const base = view ? myCampaigns : campaigns;
    const term = q.trim().toLowerCase();
    return base.filter(
      (c) =>
        (!status || c.status === status) &&
        (!category || c.category === category) &&
        (!term ||
          `${c.title} ${c.excerpt} ${c.state} ${c.lga}`
            .toLowerCase()
            .includes(term)),
    );
  }, [view, q, status, category]);

  const byState = Object.entries(
    campaigns.reduce<Record<string, number>>((m, c) => {
      m[c.state] = (m[c.state] ?? 0) + 1;
      return m;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const clearFilters = () => {
    setView("");
    setStatus("");
    setCategory("");
  };

  // The filter controls, shown in the side card on wide screens and in
  // the folding Filters row on phones.
  const filterControls = (
    <>
      {" "}
      <div className="mt-4 space-y-4">
        <Labelled label="Show">
          <FilterSelect
            label="Show"
            allLabel="All campaigns"
            value={view}
            onChange={setView}
            options={["My campaigns"]}
            className="w-full"
            filled
          />
        </Labelled>
        <Labelled label="Project category">
          <FilterSelect
            label="Category"
            allLabel="All categories"
            value={category}
            onChange={setCategory}
            options={CATEGORIES}
            className="w-full"
            filled
          />
        </Labelled>
      </div>
      <div className="mt-5 border-t border-(--line) pt-4">
        <p className="px-1 text-xs font-semibold text-foreground/70">Status</p>
        <ul className="mt-2 space-y-0.5">
          {STATUSES.map((s) => {
            const n = campaigns.filter((x) => x.status === s).length;
            const on = status === s;
            return (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => setStatus(on ? "" : s)}
                  aria-pressed={on}
                  className={cn(
                    "flex h-9 w-full items-center gap-3 rounded-[7px] px-3 text-sm transition-colors",
                    on
                      ? "bg-(--tint) font-semibold text-primary"
                      : "text-foreground/75 hover:bg-(--hover)",
                  )}
                >
                  <span className={cn("size-2 rounded-full", DOT[s])} />
                  {s}
                  <span className="ml-auto text-xs text-muted">{n}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );

  return (
    <PageGrid
      asideOnPhones={false}
      aside={
        <>
          <Panel>
            <FiltersHead
              active={[view, status, category].filter(Boolean).length > 0}
              onClear={clearFilters}
            />
            {filterControls}
          </Panel>
          <Panel>
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              Most active states
            </h2>
            <ol className="mt-3 divide-y divide-(--line)">
              {byState.map(([s, n], k) => (
                <li key={s} className="flex items-center gap-3 py-3 text-sm">
                  <span className="w-4 font-semibold text-foreground/40">
                    {k + 1}
                  </span>
                  <span className="font-medium text-foreground">{s}</span>
                  <span className="ml-auto text-xs text-muted">
                    {n} {n === 1 ? "campaign" : "campaigns"}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </>
      }
    >
      <PageIntro
        title="Campaigns"
        description="Citizens tracking public projects, from boreholes to classrooms."
        action={
          <div className="flex items-center gap-2">
            <ExpandingSearch
              value={q}
              onChange={setQ}
              placeholder="Search by title, state or LGA"
            />

            <MobileFilters
              active={[view, status, category].filter(Boolean).length}
              onClear={clearFilters}
            >
              {filterControls}
            </MobileFilters>
            <Link
              href="/campaigns/new"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-[0.8125rem] font-semibold whitespace-nowrap text-white transition-colors hover:bg-primary-hover"
            >
              <PlusIcon className="size-4" />
              New campaign
            </Link>
          </div>
        }
      />

      <p className="text-sm text-muted">
        <span className="font-semibold text-foreground">{list.length}</span>{" "}
        {list.length === 1 ? "campaign" : "campaigns"}
        {view && " · yours"}
        {status && ` · ${status}`}
        {category && ` · ${category}`}
        {q.trim() && ` · “${q.trim()}”`}
      </p>

      {list.length > 0 ? (
        <CampaignGrid>
          {list.map((c) => (
            <CampaignCard key={c.id} campaign={c} />
          ))}
        </CampaignGrid>
      ) : (
        <Empty title="No campaigns match">
          Try another status or category, or{" "}
          <Link href="/campaigns/new" className="font-semibold text-primary">
            start one
          </Link>
          .
        </Empty>
      )}
    </PageGrid>
  );
}
