"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import {
  Empty,
  PageGrid,
  PageIntro,
  Panel,
  Tabs,
} from "@/components/dashboard/ui";
import {
  CampaignsIcon,
  CommentIcon,
  DoubleCheckIcon,
  GroupsIcon,
  HeartIcon,
  ProfileIcon,
  type IconComponent,
} from "@/components/icons";
import {
  notifications as seed,
  type Notification,
  type NotificationKind,
} from "@/lib/dashboard/inbox";
import { cn } from "@/lib/utils";

/*
 * Notifications: what happened around your posts and campaigns, grouped
 * by Today / This week / Earlier. Each shows who, a small coloured badge
 * for what kind it is, what happened, what it's about, and when; unread
 * ones carry a red dot and a faint tint. Tabs narrow the list; "Mark all
 * as read" clears the dots. On the side, a count of this week's activity.
 */
const KIND: Record<
  NotificationKind,
  { icon: IconComponent | null; tone: string; label: string }
> = {
  like: { icon: HeartIcon, tone: "bg-primary", label: "Like" },
  comment: { icon: CommentIcon, tone: "bg-[#1D4ED8]", label: "Comment" },
  follow: { icon: ProfileIcon, tone: "bg-[#0F766E]", label: "New follower" },
  mention: { icon: null, tone: "bg-[#7C3AED]", label: "Mention" },
  campaign: { icon: CampaignsIcon, tone: "bg-[#B45309]", label: "Campaign" },
  group: { icon: GroupsIcon, tone: "bg-foreground", label: "Group" },
};

const VIEWS = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "mentions", label: "Mentions" },
  { key: "campaigns", label: "Campaigns" },
] as const;

const DAYS = ["Today", "This week", "Earlier"] as const;

export function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>(seed);
  const [view, setView] = useState<(typeof VIEWS)[number]["key"]>("all");
  const unread = items.filter((n) => n.unread).length;

  const shown = items.filter(
    (n) =>
      view === "all" ||
      (view === "unread" && n.unread) ||
      (view === "mentions" && (n.kind === "mention" || n.kind === "comment")) ||
      (view === "campaigns" && n.kind === "campaign"),
  );

  const readOne = (id: string) =>
    setItems((ns) =>
      ns.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    );

  const week = items.filter((n) => n.day !== "Earlier");
  const tally = (k: NotificationKind) =>
    week.filter((n) => n.kind === k).length;

  return (
    <PageGrid
      aside={
        <Panel>
          <h2 className="text-[0.9375rem] font-semibold text-foreground">
            This week
          </h2>
          <ul className="mt-3 divide-y divide-(--line)">
            {(["like", "comment", "follow", "campaign"] as const).map((k) => {
              const { icon: Glyph, tone, label } = KIND[k];
              return (
                <li key={k} className="flex items-center gap-3 py-3 text-sm">
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-full text-white",
                      tone,
                    )}
                  >
                    {Glyph && <Glyph active className="size-4" />}
                  </span>
                  <span className="text-foreground/75">
                    {label === "New follower" ? "New followers" : `${label}s`}
                  </span>
                  <span className="ml-auto font-semibold text-foreground">
                    {tally(k)}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>
      }
    >
      <PageIntro
        title="Notifications"
        description={
          unread > 0
            ? `You have ${unread} new ${unread === 1 ? "notification" : "notifications"}.`
            : "You're all caught up."
        }
        action={
          <button
            type="button"
            disabled={unread === 0}
            onClick={() =>
              setItems((ns) => ns.map((n) => ({ ...n, unread: false })))
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[0.8125rem] font-semibold whitespace-nowrap text-primary transition-colors hover:bg-(--tint) disabled:text-muted disabled:hover:bg-transparent"
          >
            <DoubleCheckIcon className="size-5" />
            Mark all as read
          </button>
        }
      />

      <Panel className="p-4">
        <Tabs
          label="Notifications"
          tabs={VIEWS.map((v) =>
            v.key === "unread" ? { ...v, count: unread } : v,
          )}
          value={view}
          onChange={setView}
        />
      </Panel>

      {shown.length === 0 ? (
        <Empty title="Nothing here">
          {view === "unread"
            ? "You've read everything."
            : "No notifications yet."}
        </Empty>
      ) : (
        DAYS.map((day) => {
          const group = shown.filter((n) => n.day === day);
          if (group.length === 0) return null;
          return (
            <Panel key={day} className="p-2">
              <h2 className="px-4 pt-3 pb-1 text-xs font-semibold text-muted">
                {day}
              </h2>
              <ul>
                {group.map((n) => (
                  <Item key={n.id} n={n} onOpen={() => readOne(n.id)} />
                ))}
              </ul>
            </Panel>
          );
        })
      )}
    </PageGrid>
  );
}

function Item({ n, onOpen }: { n: Notification; onOpen: () => void }) {
  const { icon: Glyph, tone, label } = KIND[n.kind];
  return (
    <li>
      <Link
        href={n.href}
        onClick={onOpen}
        className={cn(
          "flex items-start gap-4 rounded-[7px] px-4 py-3.5 transition-colors",
          n.unread ? "bg-(--unread) hover:bg-(--tint)" : "hover:bg-(--hover)",
        )}
      >
        <span className="relative shrink-0">
          <Avatar person={n.who} />
          <span
            title={label}
            className={cn(
              "absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full text-[0.625rem] font-bold text-white ring-2 ring-(--card)",
              tone,
            )}
          >
            {Glyph ? <Glyph active className="size-3" /> : "@"}
          </span>
        </span>
        <span className="min-w-0 flex-1 text-sm">
          <span className="text-foreground/80">
            <span className="font-semibold text-foreground">{n.who.name}</span>{" "}
            {n.text}
          </span>
          {n.target && (
            <span className="mt-1 line-clamp-1 block text-foreground/60">
              “{n.target}”
            </span>
          )}
          <span className="mt-1 block text-xs text-muted">{n.time}</span>
        </span>
        {n.unread && (
          <span
            aria-label="Unread"
            className="mt-2 size-2.5 shrink-0 rounded-full bg-primary"
          />
        )}
      </Link>
    </li>
  );
}
