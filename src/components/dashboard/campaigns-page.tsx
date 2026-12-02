"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import {
  CampaignCard,
  CampaignGrid,
} from "@/components/dashboard/campaign-card";
import {
  Empty,
  FilterMenu,
  FilterSelect,
  Labelled,
  PageGrid,
  PageIntro,
  Panel,
  SearchSelect,
  Segmented,
  Toolbar,
} from "@/components/dashboard/ui";
import { PlusIcon } from "@/components/icons";
import {
  CATEGORIES,
  STATES,
  STATUSES,
  campaigns,
  myCampaigns,
} from "@/lib/dashboard/campaigns";
import { cn } from "@/lib/utils";

/*
 * Campaigns: a header with New campaign; a toolbar card with the search
 * and a Filters button (a calm panel: all or yours, status, category);
 * then the campaigns with a count. On wide screens the
 * side column lists the most active states.
 */

const SHOW = ["All campaigns", "My campaigns"] as const;

export function CampaignsPage() {
  const [mine, setMine] = useState(false);
  const [q, setQ] = useState("");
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

  const byState = Object.entries(stateCounts())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const active = [mine, status, category, state].filter(Boolean).length;
  const results = `${list.length} ${list.length === 1 ? "campaign" : "campaigns"}`;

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
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-[0.8125rem] font-semibold whitespace-nowrap text-white transition-colors hover:bg-primary-hover"
              >
                <PlusIcon className="size-4" />
                <span className="hidden sm:inline">New campaign</span>
                <span className="sm:hidden">New</span>
              </Link>
            }
          />

          <Toolbar
            value={q}
            onChange={setQ}
            placeholder="Search by title, state or LGA"
            filters={
              <FilterMenu
                active={active}
                results={results}
                onClear={() => {
                  setMine(false);
                  setStatus("");
                  setCategory("");
                  setState("");
                }}
              >
                <Segmented
                  label="Show"
                  options={SHOW}
                  value={mine ? "My campaigns" : "All campaigns"}
                  onChange={(v) => setMine(v === "My campaigns")}
                />
                <Labelled label="Status">
                  <FilterSelect
                    label="Status"
                    allLabel="All statuses"
                    value={status}
                    onChange={setStatus}
                    options={STATUSES}
                    className="w-full"
                    filled
                  />
                </Labelled>
                <Labelled label="State">
                  <SearchSelect
                    label="States"
                    allLabel="All states"
                    value={state}
                    onChange={setState}
                    options={STATES}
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
              </FilterMenu>
            }
          />
        </>
      }
      asideOnPhones={false}
      aside={
        <Panel>
          <h2 className="text-[0.9375rem] font-semibold text-foreground">
            Most active states
          </h2>
          <ol className="mt-3 divide-y divide-(--line)">
            {byState.map(([s, n], k) => {
              const on = state === s;
              return (
                <li key={s}>
                  {/* Click a state to show only its campaigns; again to clear. */}
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setState(on ? "" : s)}
                    className={cn(
                      "-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-[7px] px-2 py-3 text-left text-sm transition-colors",
                      on ? "bg-(--tint)" : "hover:bg-(--hover)",
                    )}
                  >
                    <span
                      className={cn(
                        "w-4 font-semibold",
                        on ? "text-primary" : "text-foreground/40",
                      )}
                    >
                      {k + 1}
                    </span>
                    <span
                      className={cn(
                        "font-medium",
                        on ? "text-primary" : "text-foreground",
                      )}
                    >
                      {s}
                    </span>
                    <span className="ml-auto text-xs text-muted">
                      {n} {n === 1 ? "campaign" : "campaigns"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Panel>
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
        <CampaignGrid>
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
