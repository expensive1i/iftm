"use client";

import { useEffect, useRef, useState } from "react";

import type { Result } from "@/lib/api";

type Page<T> = Result<{ data: T[]; meta: { total: number } }>;
type Found<T> = {
  key: string;
  list: T[];
  total: number;
  page: number;
  problem?: string;
};

/**
 * A list from the API, a page at a time. While a new question loads, the
 * last answer stays (`loading` is true). `load` must be a function that
 * never changes (declared outside the component). `first` is what the
 * server already read for the starting question. Pass null to wait.
 */
export function usePages<Q extends object, T extends { id: string | number }>(
  load: (query: Q & { page?: number }) => Promise<Page<T>>,
  query: Q | null,
  first?: { list: T[]; total: number } | null,
) {
  const key = query ? JSON.stringify(query) : "";
  const [found, setFound] = useState<Found<T> | null>(() =>
    first ? { ...first, key, page: 1 } : null,
  );
  const [adding, setAdding] = useState(false);
  const [none] = useState<T[]>([]);

  // The server sent a newer first page (someone added something).
  const [start, setStart] = useState({ first, key });
  if (first && first !== start.first) {
    setStart({ ...start, first });
    if (found?.key === start.key)
      setFound({ ...first, key: start.key, page: 1 });
  }

  // Pages stay in memory after you leave them. Coming back reads the list
  // again in the background, unless you'd opened more of it (that would
  // lose your place) or the server looks after it.
  const [visit, setVisit] = useState(0);
  const [read, setRead] = useState(0);
  const been = useRef(false);
  useEffect(() => {
    if (been.current) setVisit((n) => n + 1);
    been.current = true;
  }, []);
  const stale = visit !== read && !first && found?.page === 1;

  useEffect(() => {
    if (!key || (found?.key === key && !stale)) return;
    let live = true;
    void load(JSON.parse(key) as Q).then((r) => {
      if (!live) return;
      setRead(visit);
      // Coming back with a bad connection: keep what's there.
      if (!r.ok && stale) return;
      setFound(
        r.ok
          ? { key, list: r.body.data, total: r.body.meta.total, page: 1 }
          : { key, list: [], total: 0, page: 1, problem: r.message },
      );
    });
    return () => {
      live = false;
    };
  }, [key, found?.key, load, stale, visit]);

  async function more() {
    if (!found || !query) return;
    setAdding(true);
    const r = await load({ ...query, page: found.page + 1 });
    setAdding(false);
    if (!r.ok) return;
    // Only if the question hasn't changed meanwhile; and never twice, in
    // case something new pushed the pages along.
    setFound((f) =>
      f?.key === key
        ? {
            ...f,
            page: f.page + 1,
            total: r.body.meta.total,
            list: [
              ...f.list,
              ...r.body.data.filter((c) => !f.list.some((x) => x.id === c.id)),
            ],
          }
        : f,
    );
  }

  return {
    list: found?.list ?? none,
    total: found?.total ?? 0,
    problem: found?.key === key ? found.problem : undefined,
    loading: !!key && found?.key !== key,
    adding,
    /** Load the next page; undefined when there are no more. */
    more: found && found.list.length < found.total ? more : undefined,
    retry: () => setFound(null),
    /** Put something just created at the top. */
    add: (item: T) =>
      setFound((f) =>
        f ? { ...f, total: f.total + 1, list: [item, ...f.list] } : f,
      ),
    /** Take something out (deleted, answered). */
    remove: (id: T["id"]) =>
      setFound((f) =>
        f?.list.some((x) => x.id === id)
          ? {
              ...f,
              total: f.total - 1,
              list: f.list.filter((x) => x.id !== id),
            }
          : f,
      ),
  };
}
export type Pages<T extends { id: string | number }> = ReturnType<
  typeof usePages<object, T>
>;

/** An API answer with each row turned into the app's own shape. */
export const mapPage = <A, T>(
  r: Result<{ data: A[]; meta: { total: number } }>,
  to: (row: A) => T,
): Result<{ data: T[]; meta: { total: number } }> =>
  r.ok ? { ...r, body: { data: r.body.data.map(to), meta: r.body.meta } } : r;
