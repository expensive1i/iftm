import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/*
 * A small rounded tag for a state ("Waiting", "Approved", "Hidden"), with a
 * dot in its ink. Tones are tokens in dashboard.css, so tags read well in
 * light and dark. Pick a tone with `tone`, or let `toneOf` choose one from
 * the word itself, so the same word always has the same colour everywhere.
 */
export type TagTone = "green" | "amber" | "blue" | "violet" | "grey" | "red";

const TONE: Record<TagTone, string> = {
  green: "bg-(--tag-green) text-(--tag-green-ink)",
  amber: "bg-(--tag-amber) text-(--tag-amber-ink)",
  blue: "bg-(--tag-blue) text-(--tag-blue-ink)",
  violet: "bg-(--tag-violet) text-(--tag-violet-ink)",
  grey: "bg-(--tag-grey) text-(--tag-grey-ink)",
  red: "bg-(--tag-red) text-(--tag-red-ink)",
};

/* Words that mean the same thing share a colour across every page. */
const WORDS: Record<string, TagTone> = {
  // good, done
  Active: "green",
  Approved: "green",
  Solved: "green",
  Live: "green",
  Showing: "green",
  Sent: "green",
  Completed: "green",
  Confirmed: "green",
  Kept: "green",
  Partner: "green",
  On: "green",
  // waiting on someone
  Waiting: "amber",
  New: "amber",
  Draft: "amber",
  Invited: "amber",
  "More info asked": "amber",
  Ongoing: "amber",
  Suspended: "amber",
  // in hand
  "Being checked": "blue",
  Scheduled: "blue",
  Pinned: "blue",
  "Not started": "grey",
  // passed on
  "Sent to agency": "violet",
  Featured: "violet",
  // stopped, removed
  Rejected: "red",
  Banned: "red",
  Removed: "red",
  Blocked: "red",
  Flagged: "red",
  Stopped: "red",
  Hidden: "grey",
  Archived: "grey",
  Off: "grey",
};

export const toneOf = (word: string): TagTone => WORDS[word] ?? "grey";

export function Tag({
  children,
  tone,
  dot = true,
  className,
}: {
  children: ReactNode;
  tone?: TagTone;
  /** A small dot before the word (on by default). */
  dot?: boolean;
  className?: string;
}) {
  const t = tone ?? (typeof children === "string" ? toneOf(children) : "grey");
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[0.6875rem] font-semibold whitespace-nowrap",
        TONE[t],
        className,
      )}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
