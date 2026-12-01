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
import { me, people, posts } from "@/lib/dashboard/sample";

/*
 * The middle of the feed page: a titled row of trackers with new reports
 * (red ring, like stories; a dotted ring to add your own), the composer, then the posts. The tabs (For you,
 * Following, …) sit in the top bar; the list is the same sample for every
 * tab until the API is connected.
 */

export function Feed() {
  const [draft, setDraft] = useState("");

  return (
    <div className="space-y-5">
      {/* Trackers with new reports */}
      <section
        aria-label="Trackers with new reports"
        className="rounded-[7px] border border-(--line) bg-(--card) px-5 py-4"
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
              <span className="-m-1 grid size-[4rem] place-items-center rounded-full border-2 border-dashed border-primary/45 transition-colors group-hover:border-primary">
                <span className="grid size-14 place-items-center rounded-full bg-(--tint) text-primary">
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
                className="flex w-16 shrink-0 flex-col items-center gap-2"
              >
                <Avatar person={p} size="lg" ring />
                <span className="w-full truncate text-center text-xs text-foreground">
                  {p.name.split(" ")[0]}
                </span>
              </li>
            ))}
        </ul>
      </section>

      {/* Composer */}
      <section className="rounded-[7px] border border-(--line) bg-(--card) px-5 py-4">
        <div className="flex items-start gap-3">
          <Avatar person={me} />
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={1}
            placeholder="What did you find out today?"
            aria-label="Write a post"
            className="[field-sizing:content] max-h-48 min-h-11 flex-1 resize-none rounded-[22px] bg-(--card) px-5 py-[0.6875rem] text-[0.9375rem] ring-1 ring-foreground/12 outline-none placeholder:text-muted focus:ring-primary"
          />
        </div>
        <div className="mt-2 flex items-center gap-1 pl-[3.5rem]">
          <Tool icon={PhotoIcon} label="Photo" />
          <Tool icon={NearMeIcon} label="Location" />
          <Tool icon={CampaignsIcon} label="Campaign" />
          <button
            type="button"
            disabled={!draft.trim()}
            className="ml-auto inline-flex h-9 items-center rounded-full bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:bg-primary/35"
          >
            Post
          </button>
        </div>
      </section>

      {/* Posts */}
      <div className="space-y-5">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>

      {/* End of the feed */}
      <div className="flex items-center gap-4 py-4 text-sm text-muted">
        <span className="h-px flex-1 bg-foreground/10" />
        <span className="flex items-center gap-2">
          <CheckCircleIcon className="size-5 text-primary" />
          You&apos;re all caught up
        </span>
        <span className="h-px flex-1 bg-foreground/10" />
      </div>
    </div>
  );
}

function Tool({ icon: Glyph, label }: { icon: IconComponent; label: string }) {
  return (
    <button
      type="button"
      className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm text-foreground/70 hover:bg-(--hover) hover:text-foreground"
    >
      <Glyph className="size-5 text-primary" />
      {label}
    </button>
  );
}
