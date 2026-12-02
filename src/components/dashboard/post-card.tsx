"use client";

import Image from "next/image";
import { useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import {
  CampaignsIcon,
  CommentIcon,
  HeartIcon,
  MoreIcon,
  SavedIcon,
  ShareIcon,
  type IconComponent,
} from "@/components/icons";
import { me, type Post } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

const fmt = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n);

/*
 * A post in the feed, on a plain white panel: who and where, the campaign
 * it belongs to, an optional serif title, the text (clamped, with "See
 * more", to read it all), photos, a
 * "Liked by" line, and like / comment / share / save under a fine line
 * (our own icons; like and save fill in when on). Comments open below
 * with a box to add one. Likes and saves toggle in place only for now.
 */
export function PostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  // "See more" shows only when the text is really cut off at 3 lines.
  const [cut, setCut] = useState(false);
  const measure = (el: HTMLParagraphElement | null) => {
    if (!el) return;
    const check = () => {
      if (!el.classList.contains("line-clamp-3")) return;
      setCut(el.scrollHeight > el.clientHeight + 1);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  };
  const many = (post.photos?.length ?? 0) > 1;

  return (
    <article className="rounded-md bg-(--card) px-4 pt-3 pb-2">
      {/* Header */}
      <header className="flex items-center gap-2.5">
        <Avatar person={post.author} size="sm" />
        <div className="min-w-0 flex-1">
          <Name
            person={post.author}
            className="text-sm font-semibold text-foreground"
          />
          <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted">
            <span>{post.time}</span>
            <span aria-hidden>·</span>
            <span>{post.author.place}</span>
            {post.campaign && (
              <>
                <span aria-hidden>·</span>
                {/* The campaign it belongs to, on the same line as the time */}
                <span className="inline-flex items-center gap-1 font-medium text-(--ink-accent)">
                  <CampaignsIcon className="size-3" />
                  {post.campaign}
                </span>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          aria-label="More"
          className="grid size-8 place-items-center rounded-full text-muted hover:bg-(--hover) hover:text-foreground"
        >
          <MoreIcon className="size-4" />
        </button>
      </header>

      {/* Body */}
      <div className="mt-3">
        {post.title && (
          <h2 className="text-[0.9375rem]/6 font-semibold text-foreground">
            {post.title}
          </h2>
        )}
        <p
          ref={measure}
          className={cn(
            "mt-1 text-justify text-sm/6 text-pretty [hyphens:auto] text-foreground/75 [text-justify:inter-word]",
            !more && "line-clamp-3",
          )}
        >
          {post.text}
        </p>
        {(cut || more) && (
          <button
            type="button"
            onClick={() => setMore((m) => !m)}
            className="mt-0.5 text-[0.8125rem] font-semibold text-foreground"
          >
            {more ? "Show less" : "See more"}
          </button>
        )}
      </div>

      {post.photos && (
        <div className={cn("mt-3 grid gap-2", many && "grid-cols-2")}>
          {post.photos.map((src) => (
            <div
              key={src}
              className={cn(
                "relative overflow-hidden rounded-[7px] bg-(--hover)",
                many ? "aspect-[4/3]" : "aspect-[5/2]",
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes={
                  many
                    ? "(min-width: 1280px) 360px, 35vw"
                    : "(min-width: 1280px) 720px, 70vw"
                }
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <footer className="mt-3 -mb-1 flex items-center gap-0.5 border-t border-(--line) pt-1.5 [&>*:first-child]:-ml-2">
        <Action
          onClick={() => setLiked((l) => !l)}
          pressed={liked}
          label={fmt(post.likes + (liked ? 1 : 0))}
          name="Like"
          word="Like"
          icon={HeartIcon}
          className={cn(liked && "text-primary hover:text-primary")}
        />
        <Action
          onClick={() => setOpen((o) => !o)}
          pressed={open}
          label={fmt(post.comments.length)}
          name="Comments"
          word="Comment"
          icon={CommentIcon}
        />
        <Action
          label={fmt(post.shares)}
          name="Share"
          word="Share"
          icon={ShareIcon}
        />
        <button
          type="button"
          aria-label={saved ? "Saved" : "Save"}
          aria-pressed={saved}
          onClick={() => setSaved((s) => !s)}
          className={cn(
            "ml-auto grid size-8 place-items-center rounded-[7px] text-foreground/60 hover:bg-(--hover) hover:text-foreground",
            saved && "text-primary hover:text-primary",
          )}
        >
          <SavedIcon active={saved} className="size-4" />
        </button>
      </footer>

      {/* Comments */}
      {open && (
        <div className="ftm-rise mt-2 border-t border-(--line) pt-4">
          {post.comments.length === 0 && (
            <p className="text-sm text-muted">
              No comments yet. Start the conversation.
            </p>
          )}
          <ul className="space-y-4">
            {post.comments.map((c, k) => (
              <li key={k} className="flex gap-3">
                <Avatar person={c.who} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <span className="font-semibold text-foreground">
                      {c.who.name}
                    </span>{" "}
                    <span className="text-xs text-muted">{c.time}</span>
                  </p>
                  <p className="mt-0.5 text-sm/6 text-foreground/75">
                    {c.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mt-4 flex items-center gap-3"
          >
            <Avatar person={me} size="sm" />
            <input
              placeholder="Add a comment…"
              aria-label="Add a comment"
              className="h-10 flex-1 rounded-full border border-(--field-line) bg-(--card) px-4 text-sm outline-none focus:ring-primary"
            />
          </form>
        </div>
      )}
    </article>
  );
}

function Action({
  icon: Glyph,
  label,
  name,
  word,
  onClick,
  pressed,
  className,
}: {
  icon: IconComponent;
  label: string;
  name: string;
  /** Shown after the count: "214 Like". */
  word: string;
  onClick?: () => void;
  pressed?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={`${name} (${label})`}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2 text-[0.8125rem] whitespace-nowrap text-foreground/65 transition-colors hover:bg-(--hover) hover:text-foreground",
        className,
      )}
    >
      <Glyph active={pressed} className="size-4" />
      {label} {word}
    </button>
  );
}
