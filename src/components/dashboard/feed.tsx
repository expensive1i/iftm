"use client";

import { useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import {
  CampaignsIcon,
  CheckCircleIcon,
  NearMeIcon,
  PhotoIcon,
  PlusIcon,
  ShareIcon,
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

      {/* Composer: you, the box and Post on one row; the small tools
          under it. */}
      <section className="rounded-[7px] bg-(--card) px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Avatar person={me} size="sm" />
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={1}
            placeholder="What did you find out today?"
            aria-label="Write a post"
            className="[field-sizing:content] max-h-40 min-h-9 flex-1 resize-none rounded-[18px] bg-(--hover) px-4 py-[0.4375rem] text-[0.8125rem] outline-none placeholder:text-foreground/45 focus:bg-(--card) focus:shadow-[0_0_0_1.5px_var(--primary)]"
          />
          <button
            type="button"
            disabled={!draft.trim()}
            className="group inline-flex h-9 shrink-0 items-center gap-2.5 rounded-full bg-primary pr-1 pl-4 text-[0.8125rem] font-semibold text-white transition-colors hover:bg-primary-hover disabled:bg-primary/35"
          >
            Post
            {/* The send button, attached: a white circle with the plane. */}
            <span className="grid size-7 place-items-center rounded-full bg-[#fff] text-primary transition-transform group-enabled:group-hover:translate-x-px group-disabled:text-primary/45">
              <ShareIcon className="size-3.5" />
            </span>
          </button>
        </div>
        <div className="mt-1.5 flex items-center gap-0.5 pl-[2.625rem]">
          <Tool icon={PhotoIcon} label="Photo" />
          <Tool icon={NearMeIcon} label="Location" />
          <Tool icon={CampaignsIcon} label="Campaign" />
        </div>
      </section>

      {/* Posts */}
      <div className="space-y-3">
        {posts.map((p) => (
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

function Tool({ icon: Glyph, label }: { icon: IconComponent; label: string }) {
  return (
    <button
      type="button"
      className="inline-flex h-7 items-center gap-1.5 rounded-full px-2 text-xs text-foreground/65 hover:bg-(--hover) hover:text-foreground"
    >
      <Glyph className="size-4 text-(--ink-accent)" />
      {label}
    </button>
  );
}
