"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { PostSheet, type Place } from "@/components/dashboard/post-sheet";
import {
  CampaignsIcon,
  PhotoIcon,
  SmartReportIcon,
  type IconComponent,
} from "@/components/icons";
import { useMe } from "@/lib/dashboard/me-store";
import type { LivePost } from "@/lib/posts/live";

/**
 * Where you start a post: you and a "Start a post" button (an unfinished
 * one shows as a Draft), which opens Create post. On the feed, links to
 * start a campaign or a Smart report sit below it.
 */
export function Composer({
  group,
  onPosted,
}: {
  /** On a group's page: posts go there. */
  group?: Place;
  onPosted: (post: LivePost, to: Place) => void;
}) {
  const me = useMe().person;
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);

  return (
    <>
      <section className="rounded-[7px] bg-(--card) px-4 pt-3.5 pb-2">
        <div className="flex items-center gap-3">
          <Avatar person={me} size="md" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md border border-(--field-line) bg-(--card) pr-1.5 pl-4 text-left text-sm transition-colors hover:bg-(--hover)"
          >
            {draft.trim() ? (
              <>
                <span className="shrink-0 rounded-full bg-(--pill) px-2 py-0.5 text-[0.6875rem] font-semibold text-(--ink-accent)">
                  Draft
                </span>
                <span className="truncate text-foreground">{draft}</span>
              </>
            ) : (
              <span className="flex-1 truncate font-medium text-foreground/50">
                {group
                  ? "Post to this group…"
                  : "Start a post about public money…"}
              </span>
            )}
            {/* Post, inside the field on the right */}
            <span className="ml-auto inline-flex h-8 shrink-0 items-center rounded-md bg-primary px-4 text-[0.8125rem] font-semibold text-white">
              Post
            </span>
          </button>
        </div>
        <div className="mt-1.5 flex items-center gap-0.5 sm:gap-1 sm:pl-11">
          <button type="button" onClick={() => setOpen(true)} className={TOOL}>
            <Tool icon={PhotoIcon} label="Photo" />
          </button>
          {!group && (
            <>
              <Link href="/campaigns/new" className={TOOL}>
                <Tool icon={CampaignsIcon} label="Campaign" />
              </Link>
              <Link href="/smart-report" className={TOOL}>
                <Tool icon={SmartReportIcon} label="Smart report" />
              </Link>
            </>
          )}
        </div>
      </section>

      <PostSheet
        open={open}
        onClose={() => setOpen(false)}
        draft={draft}
        setDraft={setDraft}
        group={group}
        onPosted={onPosted}
      />
    </>
  );
}

const TOOL =
  "inline-flex h-9 items-center gap-1.5 rounded-[7px] px-2.5 text-[0.8125rem] font-medium text-foreground/70 transition-colors hover:bg-(--hover) hover:text-foreground";

function Tool({ icon: Glyph, label }: { icon: IconComponent; label: string }) {
  return (
    <>
      <Glyph className="size-[1.125rem] text-foreground/60" />
      {label}
    </>
  );
}
