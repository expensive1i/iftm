"use client";

import {
  AnalyticsUpIcon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { FeatureBanner } from "@/components/dashboard/feature-banner";
import { FollowButton } from "@/components/dashboard/follow-button";
import { GroupRow } from "@/components/dashboard/group-bits";
import { Icon } from "@/components/dashboard/icon";
import { PersonLink } from "@/components/dashboard/person-link";
import { useGroups } from "@/hooks/use-groups";
import { call, listTrends, type Hashtag } from "@/lib/api";
import { NIGERIA_OUTLINE, NIGERIA_ZONES } from "@/lib/dashboard/outlines";
import { useMe } from "@/lib/dashboard/me-store";
import { isFollowing, useFollowing } from "@/lib/people/following";
import type { LivePost } from "@/lib/posts/live";

/*
 * The right-hand column of the feed: a feature banner, the hashtags people
 * use most, people from the feed to follow, and groups to join. A panel
 * with nothing to show isn't there.
 */
export function RightRail({ posts }: { posts: LivePost[] }) {
  return (
    <div className="space-y-3">
      <FeatureBanner
        href="/trends"
        title="Nigeria 2026 Budget"
        description="Live spending, state by state"
        outline={NIGERIA_OUTLINE}
        regions={NIGERIA_ZONES}
        live={[411, 339]}
      />
      <Trending />
      <ToFollow posts={posts} />
      <ToJoin />
    </div>
  );
}

const PANEL = "rounded-[7px] bg-(--card) px-4 py-3";
const TITLE =
  "flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground";

function Trending() {
  const [tags, setTags] = useState<Hashtag[]>([]);
  useEffect(() => {
    let live = true;
    void call(listTrends({ query: { limit: 4 } })).then((r) => {
      if (live && r.ok) setTags(r.body.data);
    });
    return () => {
      live = false;
    };
  }, []);
  if (!tags.length) return null;

  return (
    <section className={PANEL}>
      <h2 className={TITLE}>
        <Icon icon={AnalyticsUpIcon} className="text-(--ink-accent)" />
        Trending hashtags
      </h2>
      <ol className="mt-3 divide-y divide-(--line)">
        {tags.map((t, k) => (
          <li key={t.id}>
            <Link
              href={`/trends/${encodeURIComponent(t.name)}`}
              className="group flex items-center gap-2.5 py-2"
            >
              <span className="w-4 shrink-0 text-sm font-semibold text-foreground/40">
                {k + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground group-hover:underline">
                  #{t.name}
                </span>
                <span className="block text-xs text-muted">
                  Used {t.count.toLocaleString("en-NG")}{" "}
                  {t.count === 1 ? "time" : "times"}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <Link
        href="/trends"
        className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-(--ink-accent)"
      >
        See all trends
        <Icon icon={ArrowUpRight01Icon} className="size-4" />
      </Link>
    </section>
  );
}

function ToFollow({ posts }: { posts: LivePost[] }) {
  const me = useMe().person.id;
  const following = useFollowing();
  // Chosen once your list is read, so they stay put when you follow one.
  const [chosen, setChosen] = useState<LivePost["author"][]>();
  if (!chosen && following && posts.length) {
    const seen = new Map(posts.map((p) => [p.author.id, p.author]));
    setChosen(
      [...seen.values()]
        .filter(
          (a) => a.id && a.id !== me && !isFollowing(following, { id: a.id }),
        )
        .slice(0, 3),
    );
  }
  if (!chosen?.length) return null;

  return (
    <section className={PANEL}>
      <h2 className={TITLE}>Trackers to follow</h2>
      <ul className="mt-3 divide-y divide-(--line)">
        {chosen.map((p) => (
          <li key={p.id} className="flex items-center gap-2.5 py-2">
            <PersonLink
              person={p}
              className="flex min-w-0 flex-1 items-center gap-2.5 hover:underline"
            >
              <Avatar person={p} size="sm" />
              <Name
                person={p}
                className="block min-w-0 truncate text-sm font-semibold text-foreground"
              />
            </PersonLink>
            <FollowButton person={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ToJoin() {
  const groups = useGroups({ scope: "discover", per_page: 3 }).list;
  if (!groups.length) return null;
  return (
    <section className={PANEL}>
      <h2 className={TITLE}>Groups to join</h2>
      <ul className="mt-2 divide-y divide-(--line)">
        {groups.map((g) => (
          <li key={g.id} className="py-2">
            <GroupRow group={g} />
          </li>
        ))}
      </ul>
    </section>
  );
}
