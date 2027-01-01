"use client";

import Image from "next/image";
import { useState } from "react";

import { PeopleSheet } from "@/components/dashboard/people-list";
import { Empty } from "@/components/dashboard/ui";
import { LinkIcon } from "@/components/icons";
import type { SocialLink } from "@/lib/people/live";
import type { LivePost } from "@/lib/posts/live";
import { cn } from "@/lib/utils";

/*
 * Pieces your own profile and other people's share.
 */

type Stat = { label: string; value: string };

/**
 * Posts, followers and following. The last two open the list of people.
 * `columns` is the phone look: three columns, the number on top.
 */
export function ProfileStats({
  id,
  stats,
  columns,
}: {
  id?: number;
  stats: Stat[];
  columns?: boolean;
}) {
  const [open, setOpen] = useState<"followers" | "following">();
  return (
    <>
      <div
        className={
          columns
            ? "grid grid-cols-3 divide-x divide-(--line) border-y border-(--line) py-3"
            : "flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-muted"
        }
      >
        {stats.map((s) => {
          const list = s.label.toLowerCase();
          const body = (
            <>
              <span
                className={cn(
                  "font-semibold text-foreground",
                  columns && "block text-base",
                )}
              >
                {s.value}
              </span>{" "}
              <span className={columns ? "text-xs text-muted" : undefined}>
                {columns
                  ? s.label
                  : s.value === "1"
                    ? list.replace(/s$/, "")
                    : list}
              </span>
            </>
          );
          return id && (list === "followers" || list === "following") ? (
            <button
              key={s.label}
              type="button"
              onClick={() => setOpen(list)}
              className="hover:underline"
            >
              {body}
            </button>
          ) : (
            <span key={s.label}>{body}</span>
          );
        })}
      </div>
      <PeopleSheet
        title={open === "following" ? "Following" : "Followers"}
        query={open && id ? { by: open, id, per_page: 20 } : null}
        empty={
          open === "following"
            ? "Not following anyone yet."
            : "No followers yet."
        }
        onClose={() => setOpen(undefined)}
      />
    </>
  );
}

/** Their Facebook, X, Instagram and YouTube, when added. */
export function ProfileLinks({
  links,
  className,
}: {
  links: SocialLink[];
  className?: string;
}) {
  if (!links.length) return null;
  return (
    <p className={cn("flex flex-wrap gap-x-4 gap-y-1 text-xs", className)}>
      {links.map((l) => (
        <a
          key={l.key}
          href={l.url}
          target="_blank"
          rel="noreferrer noopener nofollow"
          className="inline-flex items-center gap-1 font-medium text-(--link) hover:underline"
        >
          <LinkIcon className="size-3.5" />
          {l.label}
        </a>
      ))}
    </p>
  );
}

/** The photos on these posts, newest first. */
export const photosOf = (posts: LivePost[]) => [
  ...new Set(posts.flatMap((p) => p.photos)),
];

/** Photos as an even grid. */
export function PhotoGrid({
  photos,
  loading,
}: {
  photos: string[];
  loading?: boolean;
}) {
  if (!photos.length)
    return (
      <Empty title={loading ? "Loading photos…" : "No photos yet"}>
        {!loading && "Photos added to posts show here."}
      </Empty>
    );
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
      {photos.map((src) => (
        <li
          key={src}
          className="relative aspect-square overflow-hidden rounded-md bg-(--hover)"
        >
          <Image
            src={src}
            alt=""
            fill
            sizes="(min-width: 1280px) 240px, 45vw"
            className="object-cover"
          />
        </li>
      ))}
    </ul>
  );
}
