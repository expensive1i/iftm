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
  Tabs,
  Toolbar,
} from "@/components/dashboard/ui";
import { saved } from "@/lib/dashboard/campaigns";
import { posts } from "@/lib/dashboard/sample";

/*
 * Saved: the campaigns and posts you bookmarked, to come back to. The same
 * search card as the other pages, with the Campaigns / Posts tabs inside
 * it; campaigns three to a row like the Campaigns page, posts in a calm
 * single column.
 */
const savedPosts = [posts[1], posts[3]];

export function SavedPage() {
  const [view, setView] = useState<"campaigns" | "posts">("campaigns");
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();

  const campaigns = saved.campaigns.filter(
    (c) =>
      !term ||
      `${c.title} ${c.excerpt} ${c.state} ${c.lga}`
        .toLowerCase()
        .includes(term),
  );
  const postsFound = savedPosts.filter(
    (p) =>
      !term ||
      `${p.title ?? ""} ${p.text} ${p.campaign ?? ""} ${p.author.name}`
        .toLowerCase()
        .includes(term),
  );

  const tabs = [
    { key: "campaigns", label: "Campaigns", count: campaigns.length },
    { key: "posts", label: "Posts", count: postsFound.length },
  ] as const;

  return (
    <PageGrid>
      <PageIntro
        title="Saved"
        description="Campaigns and posts you saved to come back to."
      />

      <Toolbar value={q} onChange={setQ} placeholder="Search your saved items">
        <Tabs label="Saved" tabs={tabs} value={view} onChange={setView} />
      </Toolbar>

      {view === "campaigns" ? (
        campaigns.length > 0 ? (
          <CampaignGrid three>
            {campaigns.map((c) => (
              <CampaignCard key={c.id} campaign={c} />
            ))}
          </CampaignGrid>
        ) : (
          <Empty
            title={term ? "No saved campaigns match" : "Nothing saved yet"}
          >
            {term
              ? "Try other words."
              : "Tap Save on a campaign to keep it here."}
          </Empty>
        )
      ) : postsFound.length > 0 ? (
        <div className="mx-auto max-w-[45rem] space-y-3">
          {postsFound.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <Empty title={term ? "No saved posts match" : "No saved posts yet"}>
          {term ? "Try other words." : "Tap Save on a post to keep it here."}
        </Empty>
      )}
    </PageGrid>
  );
}
