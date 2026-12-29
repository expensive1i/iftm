import Image from "next/image";
import type { ReactNode } from "react";

import type { TagTone } from "@/components/dashboard/kit/tag";
import { SOURCES } from "@/lib/admin/reports";
import { countries } from "@/lib/analytics/countries";
import { count, pct } from "@/lib/analytics/format";
import type { AdminDashboard, AdminUserStats } from "@/lib/api";
import { REVIEW } from "@/lib/reports/live";
import { cn } from "@/lib/utils";

/*
 * The admin's plain charts, shared by the Overview and Analytics. Bars are
 * one colour (the chart blue); statuses use the same colours as their tags.
 */
const INK: Record<TagTone, string> = {
  green: "bg-(--tag-green-ink)",
  amber: "bg-(--tag-amber-ink)",
  blue: "bg-(--tag-blue-ink)",
  violet: "bg-(--tag-violet-ink)",
  grey: "bg-(--tag-grey-ink)",
  red: "bg-(--tag-red-ink)",
};

type Counts = AdminDashboard["reports"]["in_window"];
const STEPS = ["pending", "needs_info", "approved", "rejected"] as const;

/** All reports as one bar, split by what the team decided, with a key. */
export function ReportSplit({ counts }: { counts: Counts | undefined }) {
  const total = counts?.total ?? 0;
  return (
    <>
      <p className="text-3xl font-bold text-foreground tabular-nums">
        {counts ? `${pct(counts.approved, total)}%` : "—"}
        <span className="ml-2 text-xs font-medium text-muted">published</span>
      </p>
      <div className="mt-4 flex h-3 gap-[2px] overflow-hidden rounded-full bg-(--subtle)">
        {STEPS.map((s) =>
          counts?.[s] ? (
            <span
              key={s}
              title={`${REVIEW[s].label}: ${counts[s]}`}
              className={INK[REVIEW[s].tone]}
              style={{ width: `${(counts[s] / total) * 100}%` }}
            />
          ) : null,
        )}
      </div>
      <ul className="mt-4 space-y-2.5">
        {STEPS.map((s) => (
          <li key={s} className="flex items-center gap-2.5 text-[0.8125rem]">
            <span
              aria-hidden
              className={cn("size-2.5 rounded-[3px]", INK[REVIEW[s].tone])}
            />
            <span className="flex-1 text-foreground/80">{REVIEW[s].label}</span>
            <span className="font-semibold text-foreground tabular-nums">
              {counts ? count(counts[s]) : "—"}
            </span>
            <span className="w-9 text-right text-[0.6875rem] text-muted tabular-nums">
              {counts ? `${pct(counts[s], total)}%` : ""}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Names with a number and a bar, longest first. */
export function BarList({
  rows,
  empty,
}: {
  rows: { key: string; label: string; n: number; icon?: ReactNode }[];
  empty: string;
}) {
  const top = Math.max(1, ...rows.map((r) => r.n));
  if (!rows.length)
    return <p className="py-4 text-[0.8125rem] text-muted">{empty}</p>;
  return (
    <ul className="space-y-3.5">
      {[...rows]
        .sort((a, b) => b.n - a.n)
        .map((r) => (
          <li key={r.key} className="flex items-center gap-3">
            {r.icon}
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2 text-[0.8125rem]">
                <span className="truncate text-foreground/85">{r.label}</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {count(r.n)}
                </span>
              </span>
              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-(--subtle)">
                <span
                  className="block h-full rounded-full bg-(--chart-1)"
                  style={{ width: `${(r.n / top) * 100}%` }}
                />
              </span>
            </span>
          </li>
        ))}
    </ul>
  );
}

/** Where reports came from: website, phone app, WhatsApp. */
export const SourceBars = ({ counts }: { counts: Counts | undefined }) => (
  <BarList
    rows={Object.entries(SOURCES).map(([key, label]) => ({
      key,
      label,
      n: counts?.by_source[key] ?? 0,
    }))}
    empty=""
  />
);

export function Flag({ iso2 }: { iso2: string }) {
  return (
    <Image
      src={`/flags/${iso2.toLowerCase()}.svg`}
      alt=""
      width={28}
      height={20}
      className="h-5 w-7 shrink-0 rounded-[3px] object-cover ring-1 ring-(--line)"
    />
  );
}

/** How many people each country has. */
export function PeopleBars({
  stats,
  most,
}: {
  stats: AdminUserStats | undefined;
  most?: number;
}) {
  const rows = (stats?.countries ?? [])
    .map((c) => {
      const known = countries.find((x) => x.id === c.country_id);
      return {
        key: String(c.country_id),
        label: known?.name ?? c.name ?? "Not known",
        n: c.users_count,
        icon: known && <Flag iso2={known.iso2} />,
      };
    })
    .sort((a, b) => b.n - a.n)
    .slice(0, most);
  return <BarList rows={rows} empty={stats ? "Nobody yet" : "Loading…"} />;
}
