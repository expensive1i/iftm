"use client";

import { useSyncExternalStore } from "react";

import { useSession } from "@/lib/auth/session";
import type { Delivery, LiveReport } from "@/lib/reports/live";

/*
 * The Smart report being written. It's kept outside the form so a visitor
 * can write one on the public site, log in, and find it on the dashboard
 * ready to send, photo and all. Changing a report you already sent is kept
 * apart, so it never overwrites a new one you've started. In memory only:
 * nothing about a report is stored on the device.
 */
export type Draft = {
  step: number;
  delivery: Delivery | "";
  project: string;
  stateId?: number;
  lga: string;
  story: string;
  anonymous: boolean;
  photo?: { file: File; url: string };
  /** The sent report this changes, if it isn't a new one. */
  editing?: LiveReport;
};

const EMPTY: Draft = {
  step: 0,
  delivery: "",
  project: "",
  lga: "",
  story: "",
  anonymous: false,
};

type Kept = {
  fresh: Draft;
  edit: Draft | null;
  /** Who wrote it; undefined while it's a visitor's. */
  owner?: number;
};
const NOTHING: Kept = { fresh: EMPTY, edit: null };

let kept = NOTHING;
const subs = new Set<() => void>();

function set(next: Kept) {
  // Free the previews that are no longer shown anywhere.
  const used = [next.fresh.photo?.url, next.edit?.photo?.url];
  for (const d of [kept.fresh, kept.edit])
    if (d?.photo && !used.includes(d.photo.url))
      URL.revokeObjectURL(d.photo.url);
  kept = next;
  subs.forEach((f) => f());
}

export function useDraft() {
  const session = useSession();
  const me = session.status === "in" ? session.user?.id : undefined;
  const all = useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => kept,
    () => NOTHING,
  );
  // Someone else's, on a shared computer: never shown.
  const own = (k: Kept) =>
    k.owner === undefined || k.owner === me ? k : NOTHING;
  const { fresh, edit } = own(all);

  return {
    draft: edit ?? fresh,
    put: (patch: Partial<Draft>) => {
      const k = own(kept);
      set(
        k.edit
          ? { ...k, owner: me, edit: { ...k.edit, ...patch } }
          : { ...k, owner: me, fresh: { ...k.fresh, ...patch } },
      );
    },
    /** Done with this one (it was sent, or changing it was cancelled). */
    clear: () => {
      const k = own(kept);
      set(k.edit ? { ...k, edit: null } : NOTHING);
    },
    /** Start changing a report you sent. */
    edit: (r: LiveReport) =>
      set({
        ...own(kept),
        owner: me,
        edit: {
          ...EMPTY,
          delivery: r.delivery,
          project: r.project,
          stateId: r.stateId,
          lga: r.lga,
          story: r.story,
          anonymous: !!r.mine?.anonymous,
          editing: r,
        },
      }),
  };
}
