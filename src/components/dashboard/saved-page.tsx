"use client";

import { useEffect, useState } from "react";

import {
  CampaignCard,
  CampaignGrid,
} from "@/components/dashboard/campaign-card";
import { PostList } from "@/components/dashboard/post-list";
import {
  Empty,
  PageGrid,
  PageIntro,
  Tabs,
  Toolbar,
} from "@/components/dashboard/ui";
import { useSavedPosts } from "@/hooks/use-posts";
import { call, listMyBookmarks, type Campaign as ApiCampaign } from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { toCampaign, type LiveCampaign } from "@/lib/campaigns/live";

/*
 * Saved: the campaigns and posts you bookmarked, to come back to. The same
 * search card as the other pages, with the Campaigns / Posts tabs inside
 * it; campaigns three to a row like the Campaigns page, posts in a calm
 * single column.
 */
export function SavedPage() {
  const [view, setView] = useState<"campaigns" | "posts">("campaigns");
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const saved = useSavedPosts();
  const signedIn = useSession().status === "in";
  const [mine, setMine] = useState<LiveCampaign[] | null>(null);
  const [problem, setProblem] = useState<string>();

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    void call(
      listMyBookmarks({ query: { type: "campaign", per_page: 100 } }),
      "We couldn’t load your saved campaigns.",
    ).then((r) => {
      if (!live) return;
      // Asked for campaigns only, so that's what these are.
      if (r.ok) setMine((r.body.data as ApiCampaign[]).map(toCampaign));
      else setProblem(r.message);
    });
    return () => {
      live = false;
    };
  }, [signedIn]);

  const campaigns = (mine ?? []).filter(
    (c) =>
      !term ||
      `${c.title} ${c.excerpt} ${c.state} ${c.lga}`
        .toLowerCase()
        .includes(term),
  );
  const postsFound = saved.list.filter(
    (p) => !term || `${p.text} ${p.author.name}`.toLowerCase().includes(term),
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
            title={
              problem ??
              (signedIn && !mine
                ? "Loading your saved campaigns…"
                : term
                  ? "No saved campaigns match"
                  : "Nothing saved yet")
            }
          >
            {mine &&
              (term
                ? "Try other words."
                : "Tap Save on a campaign to keep it here.")}
          </Empty>
        )
      ) : (
        <div className="mx-auto w-full max-w-[45rem]">
          <PostList
            posts={{ ...saved, list: postsFound }}
            empty={
              <Empty
                title={term ? "No saved posts match" : "No saved posts yet"}
              >
                {term
                  ? "Try other words."
                  : "Tap Save on a post to keep it here."}
              </Empty>
            }
          />
        </div>
      )}
    </PageGrid>
  );
}
