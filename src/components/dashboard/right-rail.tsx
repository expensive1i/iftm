import {
  AnalyticsUpIcon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";
import Image from "next/image";
import Link from "next/link";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { FeatureBanner } from "@/components/dashboard/feature-banner";
import { FollowButton } from "@/components/dashboard/follow-button";
import { Icon } from "@/components/dashboard/icon";
import { NIGERIA_OUTLINE, NIGERIA_ZONES } from "@/lib/dashboard/outlines";
import { groups, suggestions, trending } from "@/lib/dashboard/sample";

/*
 * The right-hand column of the feed: a feature banner, then plain white
 * panels: what's
 * trending (numbered), trackers to follow, and a featured group with its
 * photo.
 */
export function RightRail() {
  const featured = groups[0];
  return (
    <div className="space-y-5">
      <FeatureBanner
        href="/trends"
        title="Nigeria 2026 Budget"
        description="Live spending, state by state"
        outline={NIGERIA_OUTLINE}
        regions={NIGERIA_ZONES}
        live={[411, 339]}
      />
      <section className="rounded-[7px] border border-(--line) bg-(--card) px-5 py-4">
        <h2 className="flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground">
          <Icon icon={AnalyticsUpIcon} className="text-primary" />
          Trending this week
        </h2>
        <ol className="mt-3 divide-y divide-(--line)">
          {trending.map((t, k) => (
            <li key={t.tag} className="flex items-center gap-3 py-2.5">
              <span className="w-4 shrink-0 text-sm font-semibold text-foreground/40">
                {k + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">
                  #{t.tag}
                </span>
                <span className="block text-xs text-muted">{t.posts}</span>
              </span>
            </li>
          ))}
        </ol>
        <Link
          href="/trends"
          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary"
        >
          See all trends
          <Icon icon={ArrowUpRight01Icon} className="size-4" />
        </Link>
      </section>

      <section className="rounded-[7px] border border-(--line) bg-(--card) px-5 py-4">
        <h2 className="text-[0.9375rem] font-semibold text-foreground">
          Trackers to follow
        </h2>
        <ul className="mt-3 divide-y divide-(--line)">
          {suggestions.map((p) => (
            <li key={p.handle} className="flex items-center gap-3 py-2.5">
              <Avatar person={p} size="sm" />
              <span className="min-w-0 flex-1">
                <Name
                  person={p}
                  className="max-w-full truncate text-sm font-semibold text-foreground"
                />
                <span className="block truncate text-xs text-muted">
                  {p.role}
                </span>
              </span>
              <FollowButton />
            </li>
          ))}
        </ul>
      </section>

      <section className="overflow-hidden rounded-[7px] border border-(--line) bg-(--card)">
        <div className="relative aspect-[2/1]">
          <Image
            src={featured.photo}
            alt=""
            fill
            sizes="20rem"
            className="object-cover"
          />
          <span className="absolute top-3 left-3 rounded-full bg-(--card) px-2.5 py-1 text-[0.6875rem] font-semibold text-foreground">
            Featured group
          </span>
        </div>
        <div className="px-5 py-4">
          <p className="text-[0.9375rem] font-semibold text-foreground">
            {featured.name}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {featured.members} · 30 posts a week
          </p>
          <Link
            href="/groups"
            className="mt-4 flex h-10 items-center justify-center rounded-[7px] bg-(--tint) text-sm font-semibold text-primary transition-colors hover:bg-(--tint-strong)"
          >
            Join group
          </Link>
        </div>
      </section>
    </div>
  );
}
