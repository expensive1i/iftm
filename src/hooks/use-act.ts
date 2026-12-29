"use client";

import { useRef } from "react";

import type { Result } from "@/lib/api";

/** Nothing more will work after these: no connection, signed out, not allowed, too many tries. */
const STOP = [0, 401, 403, 429];

/**
 * Does one thing to one or more rows through the API, one after another,
 * then says how it went. A second click while it's working does nothing.
 * `after` runs if at least one worked (to read the list again).
 */
export function useAct(say: (text: string) => void, after: () => void) {
  const busy = useRef(false);
  return async <I>(
    items: I[],
    one: (item: I) => Promise<Result<unknown>>,
    done: string,
  ) => {
    if (busy.current || !items.length) return false;
    busy.current = true;
    if (items.length > 1) say(`Working on ${items.length}…`);
    let worked = 0;
    let problem = "";
    for (const item of items) {
      const r = await one(item);
      if (r.ok) worked++;
      else {
        problem = r.message;
        if (STOP.includes(r.status)) break;
      }
    }
    busy.current = false;
    say(
      !problem
        ? done
        : items.length > 1
          ? `${worked} of ${items.length} done. ${problem}`
          : problem,
    );
    if (worked) after();
    return !problem;
  };
}
