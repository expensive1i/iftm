"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import {
  CampaignCard,
  CampaignGrid,
} from "@/components/dashboard/campaign-card";
import {
  ActiveFilters,
  Empty,
  FilterBar,
  FilterSelect,
  PageGrid,
  PageIntro,
  Panel,
  SearchBox,
  Stat,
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
 * Campaigns: a header with counts and New campaign, then one slim row of
 * filters (search, all or yours, status, category) with the ones in use
 * as removable chips, then the campaigns. On the side, how many campaigns are in each status (click one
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

  return (
    <PageGrid
      aside={
        <>
          <Panel>
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              By status
            </h2>
            <ul className="mt-3 space-y-0.5">
              {STATUSES.map((s) => {
                const n = campaigns.filter((c) => c.status === s).length;
                const on = status === s;
                return (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => setStatus(on ? "" : s)}
                      aria-pressed={on}
                      className={cn(
                        "flex h-10 w-full items-center gap-3 rounded-[7px] px-3 text-sm transition-colors",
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
        meta={
          <>
            <Stat n={campaigns.length} label="campaigns" />
            <Stat
              n={campaigns.filter((c) => c.status === "Ongoing").length}
              label="ongoing"
              dot="bg-amber-500"
            />
            <Stat
              n={campaigns.filter((c) => c.status === "Completed").length}
              label="completed"
              dot="bg-emerald-600"
            />
          </>
        }
        action={
          <Link
            href="/campaigns/new"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[7px] bg-primary px-4 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-primary-hover"
          >
            <PlusIcon className="size-[1.125rem]" />
            New campaign
          </Link>
        }
      />

      <FilterBar>
        <SearchBox
          value={q}
          onChange={setQ}
          placeholder="Search by title, state or LGA"
          className="min-w-44 flex-1"
        />
        <FilterSelect
          label="Show"
          allLabel="All campaigns"
          value={view}
          onChange={setView}
          options={["My campaigns"]}
          className="w-[9.5rem]"
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={setStatus}
          options={STATUSES}
          className="w-32"
        />
        <FilterSelect
          label="Category"
          value={category}
          onChange={setCategory}
          options={CATEGORIES}
          className="w-40"
        />
      </FilterBar>
      <ActiveFilters
        items={[
          ...(view ? [{ label: view, onClear: () => setView("") }] : []),
          ...(status ? [{ label: status, onClear: () => setStatus("") }] : []),
          ...(category
            ? [{ label: category, onClear: () => setCategory("") }]
            : []),
          ...(q.trim()
            ? [{ label: `“${q.trim()}”`, onClear: () => setQ("") }]
            : []),
        ]}
        onClearAll={() => {
          setView("");
          setStatus("");
          setCategory("");
          setQ("");
        }}
      />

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
