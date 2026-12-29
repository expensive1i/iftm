import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Avatar } from "@/components/dashboard/avatar";
import { CampaignPhoto } from "@/components/dashboard/campaign-photo";
import { StatusBadge } from "@/components/dashboard/ui";
import { HeartIcon, NearMeIcon } from "@/components/icons";
import { placeOf } from "@/lib/campaigns/live";
import { amount, type Campaign } from "@/lib/dashboard/campaigns";

const count = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n);

/*
 * A campaign as a card: white, with a hairline border. The cover photo
 * sits inside it (a little white space around it), the status pinned on it; then the category and place, the
 * title, two lines of the story, the money (budget, % spent and a slim
 * bar), and a footer under a fine line with who started it, when, and how
 * many people support it. The whole card opens the campaign.
 */
export function CampaignCard({ campaign: c }: { campaign: Campaign }) {
  const pct =
    c.budget && c.spent !== undefined
      ? Math.min(100, Math.round((c.spent / c.budget) * 100))
      : null;

  return (
    <Link
      href={`/campaigns/${c.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[7px] bg-(--card)"
    >
      <div className="relative m-2.5 mb-0 aspect-[16/10] shrink-0 overflow-hidden rounded-[5px] bg-(--subtle)">
        <CampaignPhoto
          src={c.cover}
          sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 92vw"
        />
        <span className="absolute top-2 left-2">
          <StatusBadge status={c.status} />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-3.5 pt-3 pb-3.5">
        <p className="flex min-w-0 items-center gap-1 text-[0.6875rem] text-muted">
          <span className="truncate">{c.category}</span>
          <span aria-hidden>·</span>
          <NearMeIcon className="size-3 shrink-0" />
          <span className="truncate">{placeOf(c)}</span>
        </p>
        {/* Pointing at the card turns the title into a blue, underlined
            link, so it reads as clickable. */}
        <h3 className="mt-1.5 line-clamp-2 text-sm leading-snug font-semibold [overflow-wrap:anywhere] text-foreground decoration-1 underline-offset-2 transition-colors group-hover:text-(--link) group-hover:underline group-focus-visible:text-(--link) group-focus-visible:underline">
          {c.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs/5 text-foreground/65">
          {c.excerpt}
        </p>

        {c.budget !== undefined && (
          <div className="mt-3">
            <div className="flex items-baseline justify-between text-[0.6875rem] text-muted">
              <span>
                <span className="text-[0.8125rem] font-semibold text-foreground">
                  {amount(c.budget, c.currency)}
                </span>{" "}
                budget
              </span>
              {pct !== null && <span>{pct}% spent</span>}
            </div>
            {pct !== null && (
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-(--subtle)">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}
          </div>
        )}

        <div className="flex-1" />
        <div className="mt-3.5 flex items-center gap-1.5 border-t border-(--line) pt-3 text-[0.6875rem] text-muted">
          <Avatar person={c.author} size="xs" />
          <span className="truncate font-semibold text-foreground">
            {c.author.name}
          </span>
          <span aria-hidden>·</span>
          <span className="shrink-0">{c.time}</span>
          <span className="ml-auto flex shrink-0 items-center gap-1">
            <HeartIcon className="size-3.5" />
            {count(c.likes)}
          </span>
        </div>
      </div>
    </Link>
  );
}

/** A campaign's photo as a small square, for lists. */
export function CampaignThumb({
  campaign: c,
  className,
}: {
  campaign: Campaign;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-[7px] bg-(--subtle)",
        className,
      )}
    >
      <CampaignPhoto src={c.cover} sizes="48px" iconClass="size-4" />
    </span>
  );
}

/** Campaign cards in a grid: two across when there's room (three on the
    Campaigns page), else one. */
export function CampaignGrid({
  children,
  three,
}: {
  children: ReactNode;
  /** Three cards per row when there's room (the Campaigns page). */
  three?: boolean;
}) {
  return (
    <div className="@container">
      <div
        className={cn(
          "grid gap-3",
          three
            ? "grid-cols-1 @md:grid-cols-2 @xl:grid-cols-3"
            : "@2xl:grid-cols-2",
        )}
      >
        {children}
      </div>
    </div>
  );
}
