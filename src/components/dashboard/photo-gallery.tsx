"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { CommentBox } from "@/components/dashboard/comment-box";
import {
  CampaignsIcon,
  ChevronRightIcon,
  CommentIcon,
  HeartIcon,
  ShareIcon,
} from "@/components/icons";
import type { Post } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

/*
 * A post's photos. Up to four show in the post: one wide; two side by
 * side; three as one tall and two stacked; four or more as a 2×2 grid,
 * the fourth with "+N" over it for the rest (10 photos → four shown,
 * "+6"). Clicking a photo opens the viewer at that photo ("+N" opens at
 * the first one not shown yet).
 *
 * The viewer, like Facebook's and Instagram's: the photo on a dark stage
 * and, beside it, the post (who, when, where, the campaign, the words,
 * comments, Like / Comment / Share). Photos slide in from the side you're
 * moving to; swipe or drag to move, the arrows or ← → keys too;
 * double-click to zoom in where you clicked, again to zoom out.
 * Thumbnails along the bottom keep the current photo in view. Esc, ×, or
 * a click on the dark closes it.
 */
export function PhotoGallery({
  photos,
  post,
  ...actions
}: {
  photos: string[];
  /** The post, shown beside the photo in the viewer. */
  post?: Post;
} & Actions) {
  const [open, setOpen] = useState<number | null>(null);
  const shown = photos.slice(0, 4);
  const more = photos.length - shown.length;
  const n = shown.length;

  return (
    <>
      <div
        className={cn(
          "mt-3 grid gap-1.5 overflow-hidden rounded-md",
          n === 1 && "grid-cols-1",
          n === 2 && "grid-cols-2",
          n === 3 && "grid-cols-2 grid-rows-2",
          n >= 4 && "grid-cols-2",
        )}
      >
        {shown.map((src, k) => (
          <button
            key={src}
            type="button"
            // "+N" opens at the first photo you haven't seen yet.
            onClick={() => setOpen(more > 0 && k === 3 ? 4 : k)}
            aria-label={
              more > 0 && k === 3
                ? `View ${more} more photos`
                : `View photo ${k + 1} of ${photos.length}`
            }
            className={cn(
              "group relative overflow-hidden bg-(--hover)",
              n === 1 && "aspect-[16/9]",
              n === 2 && "aspect-[4/3]",
              n === 3 && (k === 0 ? "row-span-2" : "aspect-[4/3]"),
              n >= 4 && "aspect-[4/3]",
            )}
          >
            <Image
              src={src}
              alt=""
              fill
              sizes={
                n === 1
                  ? "(min-width: 1280px) 720px, 70vw"
                  : "(min-width: 1280px) 360px, 35vw"
              }
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            {more > 0 && k === 3 && (
              <span className="absolute inset-0 grid place-items-center bg-black/55 text-2xl font-semibold text-white">
                +{more}
              </span>
            )}
          </button>
        ))}
      </div>

      {open !== null && (
        <Viewer
          photos={photos}
          start={open}
          post={post}
          {...actions}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

/** What the viewer's Like / Comment / Share work with (from the post card). */
type Actions = {
  liked?: boolean;
  onLike?: () => void;
  /** The comments, including ones you've added. */
  comments?: Post["comments"];
  onComment?: (text: string) => void;
  onShare?: () => void;
  /** Just copied the link: Share says so for a moment. */
  copied?: boolean;
};

const fmt = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n);

/** The full-screen photo viewer. */
function Viewer({
  photos,
  start,
  post,
  liked,
  onLike,
  comments = post?.comments ?? [],
  onComment,
  onShare,
  copied,
  onClose,
}: {
  photos: string[];
  start: number;
  post?: Post;
  onClose: () => void;
} & Actions) {
  const commentInput = useRef<HTMLInputElement>(null);
  const commentsEnd = useRef<HTMLLIElement>(null);
  // A new comment scrolls into view.
  const count = comments.length;
  const firstCount = useRef(count);
  useEffect(() => {
    if (count > firstCount.current)
      commentsEnd.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [count]);
  const [i, setI] = useState(start);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  // How far the finger has pulled the strip of photos, and whether it's
  // held (while held, the strip follows the finger with no easing).
  const [drag, setDrag] = useState(0);
  const [held, setHeld] = useState(false);
  const down = useRef<{ x: number; t: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const total = photos.length;

  const show = useCallback((k: number) => {
    setI(k);
    setZoom(null);
  }, []);
  // Arrows, keys and the wheel stop at the first and last photo rather
  // than wrapping, so the strip never races back across every photo.
  const go = useCallback(
    (d: 1 | -1) => {
      setZoom(null);
      setI((x) => Math.min(total - 1, Math.max(0, x + d)));
    },
    [total],
  );

  // Trackpad swipes and the mouse wheel: once the scroll adds up to a
  // step, glide one photo, then wait for the glide to finish (a trackpad
  // fling sends many events) before taking the next.
  const wheel = useRef({ sum: 0, until: 0 });
  const onWheel = (e: React.WheelEvent) => {
    if (zoom || total < 2) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const w = wheel.current;
    const now = performance.now();
    if (now < w.until) return;
    w.sum += d;
    if (Math.abs(w.sum) >= 40) {
      go(w.sum > 0 ? 1 : -1);
      w.sum = 0;
      w.until = now + 550;
    }
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // While typing a comment, the arrow keys move the cursor instead.
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    // Keep the page behind from scrolling while the viewer is open.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
    };
  }, [go, onClose]);

  // Keep the current thumbnail in view.
  useEffect(() => {
    thumbs.current[i]?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [i]);

  // Swipe / drag: the strip follows the finger 1:1 (with a soft pull-back
  // past the first and last photo); let go past a fifth of the width, or
  // with a quick flick, and it glides on to the next photo.
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom || total < 2) return;
    // A press on the dark around the photo is a click to close, not a drag.
    if ((e.target as HTMLElement).dataset.backdrop !== undefined) return;
    down.current = { x: e.clientX, t: performance.now() };
    setHeld(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!down.current) return;
    const dx = e.clientX - down.current.x;
    const pastEnd = (i === 0 && dx > 0) || (i === total - 1 && dx < 0);
    setDrag(pastEnd ? dx / 3 : dx);
  };
  const onUp = () => {
    if (!down.current) return;
    const width = stage.current?.clientWidth ?? 400;
    const speed = drag / Math.max(1, performance.now() - down.current.t);
    const far = Math.abs(drag) > width / 5;
    const flick = Math.abs(drag) > 24 && Math.abs(speed) > 0.35;
    if (far || flick) {
      // Swipes stop at the ends instead of wrapping round.
      const k = drag < 0 ? Math.min(total - 1, i + 1) : Math.max(0, i - 1);
      if (k !== i) show(k);
    }
    down.current = null;
    setHeld(false);
    setDrag(0);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${i + 1} of ${total}`}
      // Phones: solid black, so nothing of the page shows through.
      className="fixed inset-0 z-[80] flex bg-black text-white md:bg-black/95"
    >
      {/* Stage */}
      <div className="flex min-w-0 flex-1 flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <div className="flex h-14 shrink-0 items-center justify-between px-3 md:px-5">
          <p className="text-sm text-white/80">
            {i + 1} / {total}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 place-items-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden
              className="size-5"
            >
              <path d="M7 7l10 10M17 7 7 17" />
            </svg>
          </button>
        </div>

        <div
          ref={stage}
          onWheel={onWheel}
          className="relative min-h-0 flex-1 overflow-hidden"
        >
          {/* All the photos side by side on one strip, slid to the current
              one: swiping drags the strip, and moving glides it. */}
          <div
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className={cn(
              "flex h-full touch-none select-none will-change-transform",
              !held &&
                "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              zoom
                ? "cursor-zoom-out"
                : total > 1 && (held ? "cursor-grabbing" : "cursor-grab"),
            )}
            style={{
              transform: `translate3d(calc(${-i * 100}% + ${drag}px), 0, 0)`,
            }}
          >
            {photos.map((src, k) => (
              <div
                key={src + k}
                aria-hidden={k !== i}
                data-backdrop=""
                // A click on the dark around the photo closes the viewer.
                onClick={(e) => {
                  if (e.target === e.currentTarget) onClose();
                }}
                // Phones: the photo uses the full width; wide screens leave
                // room for the arrows.
                className="h-full w-full shrink-0 md:px-16 md:py-2"
              >
                <div
                  className="relative h-full w-full overflow-hidden"
                  onDoubleClick={(e) => {
                    if (k !== i) return;
                    if (zoom) return setZoom(null);
                    const r = e.currentTarget.getBoundingClientRect();
                    setZoom({
                      x: ((e.clientX - r.left) / r.width) * 100,
                      y: ((e.clientY - r.top) / r.height) * 100,
                    });
                  }}
                >
                  <Image
                    src={src}
                    alt={`Photo ${k + 1} of ${total}`}
                    fill
                    sizes="(min-width: 768px) 80vw, 100vw"
                    draggable={false}
                    priority={k === i}
                    className="object-contain transition-transform duration-300 ease-out"
                    style={
                      zoom && k === i
                        ? {
                            transform: "scale(2.2)",
                            transformOrigin: `${zoom.x}% ${zoom.y}%`,
                          }
                        : undefined
                    }
                  />
                </div>
              </div>
            ))}
          </div>
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous photo"
                disabled={i === 0}
                className="absolute top-1/2 left-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 transition-[background-color,opacity] duration-300 hover:bg-white/20 disabled:pointer-events-none disabled:opacity-0 md:grid"
              >
                <ChevronRightIcon className="size-5 rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next photo"
                disabled={i === total - 1}
                className="absolute top-1/2 right-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 transition-[background-color,opacity] duration-300 hover:bg-white/20 disabled:pointer-events-none disabled:opacity-0 md:grid"
              >
                <ChevronRightIcon className="size-5" />
              </button>
            </>
          )}
          {!zoom && (
            <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full whitespace-nowrap bg-black/40 px-3 py-1 text-[0.6875rem] text-white/60">
              <span className="md:hidden">
                {total > 1 ? "Swipe to move · double-tap to zoom" : "Double-tap to zoom"}
              </span>
              <span className="hidden md:inline">Double-click to zoom</span>
            </p>
          )}
        </div>

        {total > 1 && (
          <div className="flex shrink-0 [scrollbar-width:none] gap-1.5 overflow-x-auto px-3 py-3 md:gap-2 md:px-5 md:py-4">
            <span className="flex-1" />
            {photos.map((src, k) => (
              <button
                key={src + k}
                ref={(el) => {
                  thumbs.current[k] = el;
                }}
                type="button"
                onClick={() => show(k)}
                aria-label={`Show photo ${k + 1}`}
                aria-current={k === i}
                className={cn(
                  "relative size-11 shrink-0 overflow-hidden rounded-md transition-[opacity,transform] md:size-14",
                  k === i
                    ? "scale-105 opacity-100 ring-2 ring-white"
                    : "opacity-40 hover:opacity-80",
                )}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </button>
            ))}
            <span className="flex-1" />
          </div>
        )}
      </div>

      {/* The post, beside the photo */}
      {post && (
        <aside className="hidden w-[22rem] shrink-0 flex-col bg-(--card) text-foreground md:flex">
          <div className="flex items-center gap-2.5 border-b border-(--line) p-4">
            <Avatar person={post.author} size="md" />
            <div className="min-w-0">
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
                    <span className="inline-flex items-center gap-1 font-medium text-(--ink-accent)">
                      <CampaignsIcon className="size-3" />
                      {post.campaign}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="min-h-0 flex-1 [scrollbar-width:thin] overflow-y-auto p-4">
            {post.title && (
              <h2 className="text-[0.9375rem]/6 font-semibold">{post.title}</h2>
            )}
            <p className="mt-1 text-sm/6 text-foreground/75">{post.text}</p>
            {comments.length === 0 ? (
              <p className="mt-5 border-t border-(--line) pt-4 text-[0.8125rem] text-muted">
                No comments yet. Start the conversation.
              </p>
            ) : (
              <ul className="mt-5 space-y-4 border-t border-(--line) pt-4">
                {comments.map((c, k) => (
                  <li key={k} className="flex gap-2.5">
                    <Avatar person={c.who} size="sm" />
                    <div className="min-w-0">
                      <p className="text-[0.8125rem]">
                        <span className="font-semibold">{c.who.name}</span>{" "}
                        <span className="text-xs text-muted">{c.time}</span>
                      </p>
                      <p className="text-[0.8125rem]/5 text-foreground/75">
                        {c.text}
                      </p>
                    </div>
                  </li>
                ))}
                <li ref={commentsEnd} aria-hidden />
              </ul>
            )}
          </div>
          <div className="flex items-center gap-1 border-t border-(--line) px-2 pt-2">
            <button
              type="button"
              onClick={onLike}
              aria-pressed={liked}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[0.8125rem] font-medium transition-colors hover:bg-(--hover)",
                liked ? "text-primary" : "text-foreground/70",
              )}
            >
              <HeartIcon active={liked} className="size-[1.125rem]" />
              {fmt(post.likes + (liked ? 1 : 0))}
            </button>
            <button
              type="button"
              onClick={() => commentInput.current?.focus()}
              aria-label={`Comment (${comments.length})`}
              className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[0.8125rem] font-medium text-foreground/70 transition-colors hover:bg-(--hover) hover:text-foreground"
            >
              <CommentIcon className="size-[1.125rem]" />
              {comments.length}
            </button>
            <button
              type="button"
              onClick={onShare}
              aria-label="Share"
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[0.8125rem] font-medium transition-colors hover:bg-(--hover) hover:text-foreground",
                copied ? "text-foreground" : "text-foreground/70",
              )}
            >
              <ShareIcon className="size-[1.125rem]" />
              {copied ? "Link copied" : fmt(post.shares)}
            </button>
          </div>
          {onComment && (
            <CommentBox
              onSend={onComment}
              inputRef={commentInput}
              className="px-3 pt-1.5 pb-3"
            />
          )}
        </aside>
      )}
    </div>,
    document.body,
  );
}
