"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Avatar, Name } from "@/components/dashboard/avatar";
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
  liked,
  onLike,
}: {
  photos: string[];
  /** The post, shown beside the photo in the viewer. */
  post?: Post;
  liked?: boolean;
  onLike?: () => void;
}) {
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
          liked={liked}
          onLike={onLike}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

const fmt = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n);

/** The full-screen photo viewer. */
function Viewer({
  photos,
  start,
  post,
  liked,
  onLike,
  onClose,
}: {
  photos: string[];
  start: number;
  post?: Post;
  liked?: boolean;
  onLike?: () => void;
  onClose: () => void;
}) {
  const [i, setI] = useState(start);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState(0);
  const downX = useRef<number | null>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const total = photos.length;

  const show = useCallback((k: number) => {
    setI((x) => {
      setDir(k > x ? "next" : "prev");
      return k;
    });
    setZoom(null);
  }, []);
  const go = useCallback(
    (d: 1 | -1) => {
      setDir(d === 1 ? "next" : "prev");
      setZoom(null);
      setI((x) => (x + d + total) % total);
    },
    [total],
  );

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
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

  // Swipe / drag: follow the finger, then move on if pulled far enough.
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom || total < 2) return;
    downX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (downX.current === null) return;
    setDrag(e.clientX - downX.current);
  };
  const onUp = () => {
    if (downX.current === null) return;
    if (drag < -60) go(1);
    else if (drag > 60) go(-1);
    downX.current = null;
    setDrag(0);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${i + 1} of ${total}`}
      className="fixed inset-0 z-[80] flex bg-black/95 text-white"
    >
      {/* Stage */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center justify-between px-5">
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
          className="relative min-h-0 flex-1 overflow-hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div
            key={i}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onDoubleClick={(e) => {
              if (zoom) return setZoom(null);
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({
                x: ((e.clientX - r.left) / r.width) * 100,
                y: ((e.clientY - r.top) / r.height) * 100,
              });
            }}
            className={cn(
              "absolute inset-x-16 inset-y-2 touch-none overflow-hidden select-none",
              dir === "next" ? "ftm-slide-next" : "ftm-slide-prev",
              zoom ? "cursor-zoom-out" : total > 1 && "cursor-grab",
            )}
            style={drag ? { transform: `translateX(${drag}px)` } : undefined}
          >
            <Image
              src={photos[i]}
              alt={`Photo ${i + 1} of ${total}`}
              fill
              sizes="80vw"
              draggable={false}
              priority
              className="object-contain transition-transform duration-300 ease-out"
              style={
                zoom
                  ? {
                      transform: "scale(2.2)",
                      transformOrigin: `${zoom.x}% ${zoom.y}%`,
                    }
                  : undefined
              }
            />
          </div>
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous photo"
                className="absolute top-1/2 left-4 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <ChevronRightIcon className="size-5 rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next photo"
                className="absolute top-1/2 right-4 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <ChevronRightIcon className="size-5" />
              </button>
            </>
          )}
          {!zoom && (
            <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1 text-[0.6875rem] text-white/60">
              Double-click to zoom
            </p>
          )}
        </div>

        {total > 1 && (
          <div className="flex shrink-0 [scrollbar-width:none] gap-2 overflow-x-auto px-5 py-4">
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
                  "relative size-14 shrink-0 overflow-hidden rounded-md transition-[opacity,transform]",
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
            {post.comments.length > 0 && (
              <ul className="mt-5 space-y-4 border-t border-(--line) pt-4">
                {post.comments.map((c, k) => (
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
              </ul>
            )}
          </div>
          <div className="flex items-center gap-1 border-t border-(--line) px-2 py-2">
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
            <span className="inline-flex h-9 items-center gap-1.5 px-2.5 text-[0.8125rem] text-foreground/70">
              <CommentIcon className="size-[1.125rem]" />
              {post.comments.length}
            </span>
            <span className="inline-flex h-9 items-center gap-1.5 px-2.5 text-[0.8125rem] text-foreground/70">
              <ShareIcon className="size-[1.125rem]" />
              {fmt(post.shares)}
            </span>
          </div>
        </aside>
      )}
    </div>,
    document.body,
  );
}
