"use client";

import { useEffect, useState } from "react";

import { call, listPostTrends, listTrends, type Hashtag } from "@/lib/api";

export type TrendScope = "all" | "posts";

/**
 * The hashtags used most, busiest first: across posts and campaigns, or in
 * posts only. Each list is read once per visit to the page.
 */
export function useTrends(scope: TrendScope) {
  const [got, setGot] = useState<{
    scope: TrendScope;
    tags: Hashtag[];
    problem?: string;
  }>();
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let live = true;
    const sorry = "We couldn’t load the trends.";
    const ask =
      scope === "posts"
        ? call(listPostTrends(), sorry)
        : call(listTrends({ query: { limit: 50 } }), sorry);
    void ask.then((r) => {
      if (!live) return;
      setGot(
        r.ok
          ? {
              scope,
              tags: [...r.body.data].sort((a, b) => b.count - a.count),
            }
          : { scope, tags: [], problem: r.message },
      );
    });
    return () => {
      live = false;
    };
  }, [scope, tries]);

  const mine = got?.scope === scope ? got : undefined;
  return {
    tags: mine?.tags ?? [],
    problem: mine?.problem,
    loading: !mine,
    again: () => setTries((n) => n + 1),
  };
}
