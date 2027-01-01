"use client";

import { useCallback, useEffect, useState } from "react";

import type { Result } from "@/lib/api";
import { useSession } from "@/lib/auth/session";

/**
 * One thing from the API by its address (a post, a group, a person), read
 * once we know who's asking. `load` must never change between renders.
 */
export function useOne<T>(
  load: (id: string) => Promise<Result<T>>,
  id: string,
) {
  const { status } = useSession();
  const [tries, setTries] = useState(0);
  const [got, setGot] = useState<{ key: string; r: Result<T> }>();
  // Signing in or out may change what you can see.
  const key = status === "loading" ? "" : `${id} ${status} ${tries}`;

  useEffect(() => {
    if (!key) return;
    let live = true;
    void load(id).then((r) => {
      if (live) setGot({ key, r });
    });
    return () => {
      live = false;
    };
  }, [id, key, load]);

  // Reading the same thing again keeps the last answer on screen.
  const r = got?.key.startsWith(`${id} `) ? got.r : undefined;
  return {
    /** Changes each time it has been read again. */
    version: got?.key,
    item: r?.ok ? r.body : undefined,
    /** What went wrong, if anything. */
    problem: r && !r.ok ? r.message : undefined,
    /** There is no such thing (rather than a bad connection). */
    missing: !!r && !r.ok && [400, 404, 422].includes(r.status),
    again: useCallback(() => setTries((n) => n + 1), []),
    /** Change it here, after something was saved. */
    change: (f: (now: T) => T) =>
      setGot((g) => (g?.r.ok ? { ...g, r: { ...g.r, body: f(g.r.body) } } : g)),
  };
}

/** The answer's `data`, in the app's own shape. */
export const mapOne = <A, T>(
  r: Result<{ data: A }>,
  to: (x: A) => T,
): Result<T> => (r.ok ? { ...r, body: to(r.body.data) } : r);
