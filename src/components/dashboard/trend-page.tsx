"use client";

import { useState } from "react";

import {
  CampaignCard,
  CampaignGrid,
} from "@/components/dashboard/campaign-card";
import { Button } from "@/components/dashboard/kit/button";
import { NotHere } from "@/components/dashboard/not-here";
import { PostList } from "@/components/dashboard/post-list";
import { Empty, PageGrid, Tabs } from "@/components/dashboard/ui";
import { useCampaigns } from "@/hooks/use-campaigns";
import { useOne } from "@/hooks/use-one";
import { usePosts } from "@/hooks/use-posts";
import { call, getTrend } from "@/lib/api";

// Only the name and the totals are used from here; the lists page on.
const load = (name: string) =>
  call(
    getTrend({ path: { name }, query: { per_page: 1 } }),
    "We couldn’t load this hashtag.",
  );

/*
 * One hashtag: its name and how many posts and campaigns use it, then
 * those posts and campaigns, newest first.
 */
export function TrendPage({ name: raw }: { name: string }) {
  const name = decodeURIComponent(raw).replace(/^#/, "");
  const found = useOne(load, name);
  const [tab, setTab] = useState<"posts" | "campaigns">("posts");
  const posts = usePosts(found.item ? { hashtag: name, per_page: 10 } : null);
  const campaigns = useCampaigns(
    found.item && tab === "campaigns" ? { hashtag: name, per_page: 12 } : null,
  );

  if (!found.item)
    return (
      <NotHere
        what="hashtag"
        found={found}
        back={{ href: "/trends", label: "See all trends" }}
      />
    );

  const { hashtag, totals } = found.item.data;
  const tabs = [
    { key: "posts" as const, label: "Posts", count: totals.posts },
    { key: "campaigns" as const, label: "Campaigns", count: totals.campaigns },
  ];

  return (
    <PageGrid>
      <section className="rounded-[7px] bg-(--card)">
        <div className="px-4 pt-5 pb-4 sm:px-6">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Trending hashtag
          </p>
          <h1 className="mt-1 text-xl/snug font-semibold [overflow-wrap:anywhere] text-foreground">
            #{hashtag.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {[
              plural(totals.posts, "post"),
              plural(totals.campaigns, "campaign"),
            ].join(" · ")}
          </p>
        </div>
        <div className="border-t border-(--line) px-3 py-2">
          <Tabs label="Hashtag" tabs={tabs} value={tab} onChange={setTab} />
        </div>
      </section>

      {tab === "posts" ? (
        <div className="mx-auto w-full max-w-[45rem] space-y-3">
          <PostList
            posts={posts}
            empty={<Empty title={`No posts with #${hashtag.name} yet`} />}
          />
        </div>
      ) : campaigns.list.length > 0 ? (
        <>
          <CampaignGrid three>
            {campaigns.list.map((c) => (
              <CampaignCard key={c.id} campaign={c} />
            ))}
          </CampaignGrid>
          {campaigns.more && (
            <div className="pt-2 text-center">
              <Button
                variant="outline"
                disabled={campaigns.adding}
                onClick={() => void campaigns.more?.()}
              >
                {campaigns.adding ? "Loading…" : "Show more"}
              </Button>
            </div>
          )}
        </>
      ) : campaigns.loading ? (
        <Empty title="Loading campaigns…" />
      ) : campaigns.problem ? (
        <Empty title={campaigns.problem}>
          <Button variant="outline" size="md" onClick={campaigns.retry}>
            Try again
          </Button>
        </Empty>
      ) : (
        <Empty title={`No campaigns with #${hashtag.name} yet`} />
      )}
    </PageGrid>
  );
}

const plural = (n: number, word: string) =>
  `${n.toLocaleString("en-NG")} ${n === 1 ? word : `${word}s`}`;
