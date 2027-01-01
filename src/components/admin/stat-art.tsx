import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/*
 * Small two-tone drawings for the admin's stats, made for this admin (not
 * the line icons used in menus). Each sits in a 48×48 box: a soft shape
 * in the chart blue behind, and the drawing in the text colour on top, so
 * they work in light and dark. Pick one by name: <StatArt name="clock" />.
 */
const SOFT = "fill-(--chart-1)/12";
const LINE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const ART = {
  /** Waiting, time. */
  clock: (
    <>
      <circle cx="24" cy="24" r="17" className={SOFT} />
      <circle cx="24" cy="24" r="13" {...LINE} />
      <path d="M24 16.5V24l5 3.5" {...LINE} />
      <path
        d="M24 7v2.5M41 24h-2.5M24 41v-2.5M7 24h2.5"
        {...LINE}
        strokeWidth={1.5}
        opacity={0.4}
      />
    </>
  ),
  /** Reported, flagged. */
  flag: (
    <>
      <path
        d="M15 10c6-3 11 3 17 0s8-1 8-1v15s-2-2-8 1-11-3-17 0Z"
        className={SOFT}
      />
      <path d="M13 41V9" {...LINE} />
      <path d="M13 10c6-3 11 3 17 0s8-1 8-1v15s-2-2-8 1-11-3-17 0" {...LINE} />
      <circle cx="13" cy="41" r="1.5" fill="currentColor" />
    </>
  ),
  /** Done, decided. */
  done: (
    <>
      <rect x="8" y="8" width="32" height="32" rx="10" className={SOFT} />
      <rect x="12" y="12" width="24" height="24" rx="7" {...LINE} />
      <path d="m18.5 24.5 4 4 7.5-8.5" {...LINE} strokeWidth={2.4} />
    </>
  ),
  /** People. */
  people: (
    <>
      <circle cx="31" cy="17" r="6" className={SOFT} />
      <path d="M22 38c0-6 4-10 9-10s9 4 9 10Z" className={SOFT} />
      <circle cx="19" cy="18" r="6" {...LINE} />
      <path d="M8 38c0-6.5 5-11 11-11s11 4.5 11 11" {...LINE} />
      <path
        d="M31 11a6 6 0 0 1 0 12M35 28c3 1.5 5 5 5 10"
        {...LINE}
        opacity={0.45}
      />
    </>
  ),
  /** Blue badge, verified. */
  badge: (
    <>
      <path
        d="M24 6l4.6 3.4 5.7-.4 1.8 5.4 4.6 3.4-1.8 5.4 1.8 5.4-4.6 3.4-1.8 5.4-5.7-.4L24 42l-4.6-3.4-5.7.4-1.8-5.4-4.6-3.4 1.8-5.4-1.8-5.4 4.6-3.4 1.8-5.4 5.7.4Z"
        className={SOFT}
      />
      <path
        d="M24 10l3.5 2.6 4.4-.3 1.3 4.2 3.6 2.6-1.4 4.1 1.4 4.1-3.6 2.6-1.3 4.2-4.4-.3L24 36.4l-3.5-2.6-4.4.3-1.3-4.2-3.6-2.6 1.4-4.1-1.4-4.1 3.6-2.6 1.3-4.2 4.4.3Z"
        {...LINE}
      />
      <path d="m19 23.5 3.5 3.5 6.5-7" {...LINE} strokeWidth={2.4} />
    </>
  ),
  /** Campaigns: a megaphone. */
  campaign: (
    <>
      <path
        d="M12 19h7l14-8v26l-14-8h-7a4 4 0 0 1-4-4v-2a4 4 0 0 1 4-4Z"
        className={SOFT}
      />
      <path
        d="M10 20h7l13-7v22l-13-7h-7a3 3 0 0 1-3-3v-2a3 3 0 0 1 3-3Z"
        {...LINE}
      />
      <path d="M17 28l3 9h4l-2-8" {...LINE} />
      <path
        d="M36 19.5c1.5 1 2.5 2.7 2.5 4.5s-1 3.5-2.5 4.5M40 15c3 2.2 4.5 5.4 4.5 9s-1.5 6.8-4.5 9"
        {...LINE}
        opacity={0.45}
      />
    </>
  ),
  /** Money: stacked coins. */
  money: (
    <>
      <ellipse cx="29" cy="30" rx="12" ry="5" className={SOFT} />
      <path d="M17 30v6c0 2.8 5.4 5 12 5s12-2.2 12-5v-6" className={SOFT} />
      <ellipse cx="20" cy="13" rx="11" ry="4.5" {...LINE} />
      <path d="M9 13v6c0 2.5 4.9 4.5 11 4.5S31 21.5 31 19v-6" {...LINE} />
      <path d="M9 19v6c0 2.5 4.9 4.5 11 4.5 1 0 2-.1 3-.2" {...LINE} />
      <ellipse cx="29" cy="30" rx="11" ry="4.5" {...LINE} />
      <path d="M18 30v6c0 2.5 4.9 4.5 11 4.5S40 38.5 40 36v-6" {...LINE} />
    </>
  ),
  /** Smart reports: a clipboard with a place pin. */
  report: (
    <>
      <rect x="9" y="9" width="26" height="33" rx="5" className={SOFT} />
      <rect x="11" y="10" width="22" height="29" rx="4" {...LINE} />
      <path
        d="M17 10V8.5A1.5 1.5 0 0 1 18.5 7h7A1.5 1.5 0 0 1 27 8.5V10"
        {...LINE}
      />
      <path d="M16 19h12M16 25h7" {...LINE} opacity={0.45} />
      <path
        d="M35 42s-6-5.6-6-10a6 6 0 0 1 12 0c0 4.4-6 10-6 10Z"
        {...LINE}
        fill="var(--card)"
      />
      <circle cx="35" cy="32" r="2" fill="currentColor" />
    </>
  ),
  /** Growth: bars and an arrow up. */
  trend: (
    <>
      <rect x="8" y="8" width="32" height="32" rx="9" className={SOFT} />
      <path d="M14 36v-6M22 36v-11M30 36V21" {...LINE} strokeWidth={3} />
      <path d="m13 21 8-7 5 4 9-8" {...LINE} />
      <path d="M30 10h5v5" {...LINE} />
    </>
  ),
  /** Posts and comments: two speech bubbles. */
  chat: (
    <>
      <path
        d="M26 18h10a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-1v5l-6-5h-3a5 5 0 0 1-5-5"
        className={SOFT}
      />
      <path
        d="M12 8h14a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-8l-7 6v-6h0a4 4 0 0 1-4-4V13a5 5 0 0 1 5-5Z"
        {...LINE}
      />
      <path d="M14 15h10M14 20h6" {...LINE} opacity={0.45} />
      <path
        d="M31 18h5a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-1v5l-6-5h-3a5 5 0 0 1-4-2"
        {...LINE}
        opacity={0.45}
      />
    </>
  ),
  /** Papers, files. */
  document: (
    <>
      <path
        d="M13 8h15l9 9v20a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5Z"
        className={SOFT}
      />
      <path
        d="M15 7h12l9 9v20a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4Z"
        {...LINE}
      />
      <path d="M27 7v6a3 3 0 0 0 3 3h6" {...LINE} />
      <path d="M17 24h12M17 30h8" {...LINE} opacity={0.45} />
    </>
  ),
  /** Photos. */
  photo: (
    <>
      <rect x="6" y="10" width="34" height="28" rx="6" className={SOFT} />
      <rect x="8" y="11" width="32" height="26" rx="5" {...LINE} />
      <circle cx="18" cy="20" r="3" {...LINE} />
      <path d="m9 33 9-8 6 5 5-4 10 8" {...LINE} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type StatArtName = keyof typeof ART;

export function StatArt({
  name,
  className,
}: {
  name: StatArtName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className={cn("size-12 text-foreground/35", className)}
    >
      {ART[name]}
    </svg>
  );
}
