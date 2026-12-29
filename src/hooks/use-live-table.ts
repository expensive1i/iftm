"use client";

import { useCallback, useEffect, useState } from "react";

import { useDebounced } from "@/hooks/use-debounced";
import { usePlaces } from "@/hooks/use-places";
import { useAdminRole } from "@/lib/admin/me";
import { countries } from "@/lib/analytics/countries";
import type { Result } from "@/lib/api";

type Page<T> = Result<{ data: T[]; meta: { total: number } }>;
type Paging = { page?: number; per_page?: number; s?: string };
type View = {
  q: string;
  tab: string;
  picked: Record<string, string>;
  /** Counted from 0. */
  page: number;
  size: number;
};

/** The API's most rows per request, and how many requests one export makes. */
const MOST = 100;
const EXPORT_PAGES = 10;

/**
 * The rows of an admin table, read from the API a page at a time. It holds
 * what's typed, picked and open, and turns it into the API's question; give
 * the result to <DataTable live={…}>.
 *
 * `load` must never change between renders. `ask` turns the tab and filters
 * into the API's words. `places` adds Country and State filters ("world"),
 * or only Nigeria's states ("nigeria"); country admins only ever see theirs.
 */
export function useLiveTable<Q extends Paging, T>(
  load: (query: Q) => Promise<Page<T>>,
  ask: (view: Pick<View, "tab" | "picked">) => Omit<Q, keyof Paging>,
  { tab = "", places }: { tab?: string; places?: "world" | "nigeria" } = {},
) {
  const [view, setView] = useState<View>({
    q: "",
    tab,
    picked: {},
    page: 0,
    size: 10,
  });
  const words = useDebounced(view.q.trim());

  const { country: mine } = useAdminRole();
  const chosen = countries.find((c) => c.name === view.picked.country)?.id;
  const country = places === "nigeria" ? 1 : (mine ?? chosen);
  const { states } = usePlaces(places ? country : undefined);
  const state = states.find((s) => s.label === view.picked.state)?.value;

  const query = {
    ...ask(view),
    ...(places === "world" && chosen && { country_id: chosen }),
    ...(places && state && { state_id: Number(state) }),
    s: words || undefined,
    page: view.page + 1,
    per_page: view.size,
  } as unknown as Q;
  const key = JSON.stringify(query);

  const [found, setFound] = useState<{
    key: string;
    rows: T[];
    total: number;
    problem?: string;
  } | null>(null);
  const [tries, setTries] = useState(0);

  // Also runs when you come back to the page, so it's never out of date.
  useEffect(() => {
    let live = true;
    const asked = JSON.parse(key) as Q;
    void load(asked).then((r) => {
      if (!live) return;
      if (!r.ok)
        // Reading the same thing again and failing: keep what's there.
        return setFound((f) =>
          f?.key === key && !f.problem
            ? f
            : { key, rows: [], total: 0, problem: r.message },
        );
      const { data, meta } = r.body;
      const { page = 1, per_page = 10 } = asked;
      // The last row of the last page went: step back a page.
      if (!data.length && page > 1 && meta.total > 0)
        return setView((v) => ({
          ...v,
          page: Math.min(v.page, Math.ceil(meta.total / per_page)) - 1,
        }));
      setFound({ key, rows: data, total: meta.total });
    });
    return () => {
      live = false;
    };
  }, [key, load, tries]);

  return {
    ...view,
    rows: found?.rows ?? [],
    total: found?.total ?? 0,
    problem: found?.key === key ? found.problem : undefined,
    /** Nothing has come yet. */
    first: !found,
    loading: found?.key !== key || words !== view.q.trim(),
    /** Change what's asked for; anything but the page goes back to page 1. */
    set: (next: Partial<View>) =>
      setView((v) => {
        const picked = next.picked && { ...next.picked };
        // Another country has other states.
        if (picked && picked.country !== v.picked.country) delete picked.state;
        return { ...v, page: 0, ...next, ...(picked && { picked }) };
      }),
    /** Read this page again, after something changed. */
    reload: useCallback(() => setTries((n) => n + 1), []),
    /** The Country and State filters, if asked for. */
    places: [
      ...(places === "world" && !mine
        ? [
            {
              key: "country",
              label: "Country",
              options: countries.map((c) => c.name),
            },
          ]
        : []),
      ...(places && states.length
        ? [
            {
              key: "state",
              label: "State",
              options: states.map((s) => s.label),
            },
          ]
        : []),
    ],
    /** Everything that matches, for a download (up to 1,000 rows). */
    all: async (): Promise<Result<{ rows: T[]; total: number }>> => {
      const rows: T[] = [];
      for (let page = 1; ; page++) {
        const r = await load({ ...query, page, per_page: MOST });
        if (!r.ok) return r;
        const { data, meta } = r.body;
        rows.push(...data);
        if (!data.length || rows.length >= meta.total || page === EXPORT_PAGES)
          return { ...r, body: { rows, total: meta.total } };
      }
    },
  };
}
export type LiveTable<T> = Omit<
  ReturnType<typeof useLiveTable<Paging, T>>,
  never
>;
