"use client";

import { useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import {
  CampaignsIcon,
  CheckCircleIcon,
  NearMeIcon,
  PhotoIcon,
  PlusIcon,
  type IconComponent,
} from "@/components/icons";
import { PostCard } from "@/components/dashboard/post-card";
import { PostSheet } from "@/components/dashboard/post-sheet";
import { plainText } from "@/components/dashboard/post-text";
import { useMe } from "@/lib/dashboard/me-store";
import { people, posts, type Post } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

/*
 * The middle of the feed page: a titled row of trackers with new reports
 * (red ring, like stories; a dotted ring to add your own), the composer, then the posts. The tabs (For you,
 * Following, …) sit in the top bar; the list is the same sample for every
 * tab until the API is connected.
 */

export function Feed() {
  // You, as you've set yourself up in Edit profile.
  const me = useMe().person;
  const [draft, setDraft] = useState("");
  // Posts you publish here, newest first, above the rest of the feed.
  const [mine, setMine] = useState<Post[]>([]);
  // Writing happens in Create post (a sheet on phones, a modal on desktop).
  const [sheet, setSheet] = useState(false);

  return (
    <div className="space-y-3">
      {/* Trackers with new reports */}
      <section
        aria-label="Trackers with new reports"
        className="rounded-[7px] bg-(--card) px-4 py-3"
      >
        <h2 className="text-[0.9375rem] font-semibold text-foreground">
          New reports from trackers
        </h2>
        <ul className="-mx-2 mt-2 flex [scrollbar-width:none] gap-4 overflow-x-auto px-2 py-1.5">
          <li className="w-16 shrink-0">
            <button
              type="button"
              className="group flex w-full flex-col items-center gap-2"
            >
              {/* Dotted ring, the same size as the story rings, so it
                  reads as "your empty slot: add a report". */}
              <span className="-m-1 grid size-[3.25rem] place-items-center rounded-full border-2 border-dashed border-primary/45 transition-colors group-hover:border-primary">
                <span className="grid size-11 place-items-center rounded-full bg-(--pill) text-(--ink-accent)">
                  <PlusIcon className="size-6" />
                </span>
              </span>
              <span className="text-xs text-foreground">Your report</span>
            </button>
          </li>
          {Object.values(people)
            .filter((p) => p.handle !== me.handle)
            .map((p) => (
              <li
                key={p.handle}
                className="flex w-16 shrink-0 flex-col items-center gap-1.5"
              >
                <Avatar person={p} size="lg" ring />
                <span className="w-full truncate text-center text-xs text-foreground">
                  {p.name.split(" ")[0]}
                </span>
              </li>
            ))}
        </ul>
      </section>

      {/* Composer, LinkedIn-style: you and a "Start a post" button (an
          unfinished post shows as a Draft); then Photo, Location and
          Campaign across the full width. Everything opens Create post. */}
      <section className="rounded-[7px] bg-(--card) px-4 pt-3.5 pb-2">
        <div className="flex items-center gap-3">
          <Avatar person={me} size="md" />
          <button
            type="button"
            onClick={() => setSheet(true)}
            className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md border border-(--field-line) bg-(--card) pr-1.5 pl-4 text-left text-sm transition-colors hover:bg-(--hover)"
          >
            {plainText(draft) ? (
              <>
                <span className="shrink-0 rounded-full bg-(--pill) px-2 py-0.5 text-[0.6875rem] font-semibold text-(--ink-accent)">
                  Draft
                </span>
                <span className="truncate text-foreground">
                  {plainText(draft)}
                </span>
              </>
            ) : (
              <span className="flex-1 truncate font-medium text-foreground/50">
                Start a post about public money…
              </span>
            )}
            {/* Post, inside the field on the right */}
            <span className="ml-auto inline-flex h-8 shrink-0 items-center rounded-md bg-primary px-4 text-[0.8125rem] font-semibold text-white">
              Post
            </span>
          </button>
        </div>
        <div className="mt-1.5 flex items-center gap-0.5 sm:gap-1 sm:pl-11">
          <Tool
            icon={PhotoIcon}
            label="Photo"
            tint="text-foreground/60"
            onClick={() => setSheet(true)}
          />
          <Tool
            icon={NearMeIcon}
            label="Location"
            tint="text-foreground/60"
            onClick={() => setSheet(true)}
          />
          <Tool
            icon={CampaignsIcon}
            label="Campaign"
            tint="text-foreground/60"
            onClick={() => setSheet(true)}
          />
        </div>
      </section>

      <PostSheet
        open={sheet}
        onClose={() => setSheet(false)}
        draft={draft}
        setDraft={setDraft}
        onPost={(html, photos) =>
          setMine((ps) => [
            {
              id: `mine-${ps.length + 1}`,
              author: me,
              time: "Just now",
              text: plainText(html),
              html: html || undefined,
              photos: photos.length ? photos : undefined,
              likes: 0,
              comments: [],
              shares: 0,
            },
            ...ps,
          ])
        }
      />

      {/* Posts */}
      <div className="space-y-3">
        {[...mine, ...posts].map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>

      {/* End of the feed */}
      <div className="flex items-center gap-4 py-4 text-sm text-muted">
        <span className="h-px flex-1 bg-foreground/10" />
        <span className="flex items-center gap-2">
          <CheckCircleIcon className="size-5 text-(--ink-accent)" />
          You&apos;re all caught up
        </span>
        <span className="h-px flex-1 bg-foreground/10" />
      </div>
    </div>
  );
}

function Tool({
  icon: Glyph,
  label,
  tint,
  onClick,
}: {
  icon: IconComponent;
  label: string;
  tint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-1.5 rounded-[7px] px-2.5 text-[0.8125rem] font-medium text-foreground/70 transition-colors hover:bg-(--hover) hover:text-foreground"
    >
      <Glyph className={cn("size-[1.125rem]", tint)} />
      {label}
    </button>
  );
}
