"use client";

import Link from "next/link";
import { useState } from "react";

import { CampaignRows } from "@/components/dashboard/campaign-row";
import { FilterPill, FilterPills } from "@/components/dashboard/filter-pills";
import { Button } from "@/components/dashboard/kit/button";
import { PageGrid, PageIntro, Panel, Toolbar } from "@/components/dashboard/ui";
import { ChevronRightIcon } from "@/components/icons";
import { useCampaigns } from "@/hooks/use-campaigns";
import { useTrends, type TrendScope } from "@/hooks/use-trends";
import type { Hashtag } from "@/lib/api";

/*
 * Trends: the hashtags people use most, ranked, with how often each was
 * used. Search narrows them; "Where" picks posts and campaigns together or
 * posts only. Each opens its own page of posts and campaigns. On the side,
 * the campaigns trending now.
 */
const WHERE: Record<string, TrendScope> = {
  "In posts": "posts",
};

export function TrendsPage() {
  const [q, setQ] = useState("");
  const [where, setWhere] = useState("");
  const trends = useTrends(WHERE[where] ?? "all");
  const term = q.trim().toLowerCase().replace(/^#/, "");
  const list = trends.tags
    .map((t, k) => ({ ...t, rank: k + 1 }))
    .filter((t) => !term || t.name.toLowerCase().includes(term));
  const top = useCampaigns({ per_page: 4, sort: "trending" }).list;

  return (
    <PageGrid
      top={
        <>
          <PageIntro
            title="Trends"
            description="The hashtags people are using most across Follow The Money."
          />
          <Toolbar
            filterCount={where ? 1 : 0}
            value={q}
            onChange={setQ}
            placeholder="Search hashtags"
          >
            <FilterPills active={where ? 1 : 0} onClear={() => setWhere("")}>
              <FilterPill
                label="Where"
                allLabel="Posts and campaigns"
                value={where}
                onChange={setWhere}
                options={Object.keys(WHERE)}
              />
            </FilterPills>
          </Toolbar>
        </>
      }
      aside={
        top.length > 0 && (
          <Panel>
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              Trending campaigns
            </h2>
            <CampaignRows
              campaigns={top}
              note={(c) =>
                `${c.likes.toLocaleString("en-NG")} ${c.likes === 1 ? "like" : "likes"}`
              }
            />
          </Panel>
        )
      }
    >
      <Panel className="p-2">
        <h2 className="px-4 pt-3 pb-2 text-[0.9375rem] font-semibold text-foreground">
          Trending now
          {!trends.loading && !trends.problem && (
            <span className="ml-2 text-xs font-normal text-muted">
              {list.length} {list.length === 1 ? "hashtag" : "hashtags"}
            </span>
          )}
        </h2>
        {trends.loading ? (
          <ol aria-label="Loading trends">
            {[0, 1, 2, 3, 4].map((k) => (
              <li
                key={k}
                className="flex items-center gap-4 border-b border-(--line) px-4 py-4 last:border-b-0"
              >
                <span className="h-4 w-6 animate-pulse rounded bg-(--subtle)" />
                <span className="h-4 w-40 animate-pulse rounded bg-(--subtle)" />
              </li>
            ))}
          </ol>
        ) : trends.problem ? (
          <div className="px-4 py-10 text-center text-sm text-muted">
            {trends.problem}
            <Button
              variant="outline"
              size="sm"
              onClick={trends.again}
              className="mx-auto mt-3 flex"
            >
              Try again
            </Button>
          </div>
        ) : list.length > 0 ? (
          <ol>
            {list.map((t) => (
              <TrendRow key={t.id} tag={t} rank={t.rank} />
            ))}
          </ol>
        ) : (
          <p className="px-4 py-10 text-center text-sm text-muted">
            {term
              ? "No hashtags match. Try another word."
              : "No trends yet. Use a #hashtag in a post to start one."}
          </p>
        )}
      </Panel>
    </PageGrid>
  );
}

function TrendRow({ tag: t, rank }: { tag: Hashtag; rank: number }) {
  return (
    <li className="border-b border-(--line) last:border-b-0">
      <Link
        href={`/trends/${encodeURIComponent(t.name)}`}
        className="group flex items-center gap-3 rounded-[7px] px-4 py-3.5 transition-colors hover:bg-(--hover) sm:gap-5"
      >
        <span className="w-6 text-center text-sm font-bold text-primary">
          {rank}
        </span>
        <span className="min-w-0 flex-1 text-[0.9375rem] font-semibold [overflow-wrap:anywhere] text-foreground">
          #{t.name}
        </span>
        <span className="text-right">
          <span className="block text-sm font-semibold text-foreground">
            {t.count.toLocaleString("en-NG")}
          </span>
          <span className="block text-xs text-foreground/60">
            {t.count === 1 ? "use" : "uses"}
          </span>
        </span>
        <ChevronRightIcon className="size-4 shrink-0 text-muted" />
      </Link>
    </li>
  );
}
