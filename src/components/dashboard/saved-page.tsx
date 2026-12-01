"use client";

import { useState } from "react";

import {
  CampaignCard,
  CampaignGrid,
} from "@/components/dashboard/campaign-card";
import { PostCard } from "@/components/dashboard/post-card";
import {
  Empty,
  PageGrid,
  PageIntro,
  Panel,
  Tabs,
} from "@/components/dashboard/ui";
import { saved } from "@/lib/dashboard/campaigns";
import { posts } from "@/lib/dashboard/sample";

/*
 * Saved: the campaigns and posts you bookmarked, to come back to.
 */
const savedPosts = [posts[1], posts[3]];

const VIEWS = [
  { key: "campaigns", label: "Campaigns", count: saved.campaigns.length },
  { key: "posts", label: "Posts", count: savedPosts.length },
] as const;

export function SavedPage() {
  const [view, setView] = useState<(typeof VIEWS)[number]["key"]>("campaigns");

  return (
    <PageGrid>
      <PageIntro
        title="Saved"
        description="Campaigns and posts you saved to come back to."
      />
      <Panel className="p-4">
        <Tabs label="Saved" tabs={VIEWS} value={view} onChange={setView} />
      </Panel>
      {view === "campaigns" ? (
        saved.campaigns.length > 0 ? (
          <CampaignGrid>
            {saved.campaigns.map((c) => (
              <CampaignCard key={c.id} campaign={c} />
            ))}
          </CampaignGrid>
        ) : (
          <Empty title="Nothing saved yet">
            Tap Save on a campaign to keep it here.
          </Empty>
        )
      ) : (
        <div className="mx-auto max-w-[45rem] space-y-5">
          {savedPosts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </PageGrid>
  );
}
