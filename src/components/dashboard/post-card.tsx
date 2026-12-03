"use client";

import { useState } from "react";

import { ActionMenu, type MenuItem } from "@/components/dashboard/action-menu";
import { Avatar, Name } from "@/components/dashboard/avatar";
import { CommentBox } from "@/components/dashboard/comment-box";
import { PhotoGallery } from "@/components/dashboard/photo-gallery";
import { useToast } from "@/components/dashboard/toast";
import {
  CampaignsIcon,
  CommentIcon,
  EditIcon,
  EyeOffIcon,
  FlagIcon,
  HeartIcon,
  LinkIcon,
  SavedIcon,
  ShareIcon,
  TrashIcon,
  UnfollowIcon,
  type IconComponent,
} from "@/components/icons";
import { useMe } from "@/lib/dashboard/me-store";
import type { Post } from "@/lib/dashboard/sample";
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
  const me = useMe().person;
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  // The comments, so ones you add show here and in the photo viewer.
  const [comments, setComments] = useState(post.comments);
  const addComment = (text: string) =>
    setComments((cs) => [...cs, { who: me, text, time: "Just now" }]);
  const [copied, setCopied] = useState(false);
  const [toast, notify] = useToast();
  const link = () => `${window.location.origin}/feed#${post.id}`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link());
      return true;
    } catch {
      return false; /* clipboard blocked */
    }
  };
  const share = async () => {
    try {
      // Phones: the system share sheet. Computers: copy the link.
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({
          title: post.title ?? post.author.name,
          url: link(),
        });
        return;
      }
    } catch {
      return; /* share cancelled */
    }
    if (await copyLink()) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  // The ⋯ menu. Your own posts: edit, copy link, save, delete. Others':
  // save, copy link, unfollow, not interested, report.
  const mine = post.author.handle === me.handle;
  const first = post.author.name.split(" ")[0];
  const [text, setText] = useState(post.text);
  const [html, setHtml] = useState(post.html);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [gone, setGone] = useState<null | "hidden" | "deleted">(null);
  const [cut, setCut] = useState(false);
  const toggleSave = () => {
    setSaved((s) => !s);
    notify(saved ? "Removed from Saved" : "Saved");
  };
  const menu: MenuItem[] = mine
    ? [
        {
          label: "Edit post",
          icon: EditIcon,
          onSelect: () => {
            setDraft(text);
            setEditing(true);
          },
        },
        {
          label: "Copy link to post",
          icon: LinkIcon,
          onSelect: async () =>
            notify(
              (await copyLink()) ? "Link copied" : "Couldn't copy the link",
            ),
        },
        {
          label: saved ? "Unsave" : "Save",
          icon: SavedIcon,
          onSelect: toggleSave,
        },
        {
          label: "Delete post",
          icon: TrashIcon,
          danger: true,
          divide: true,
          onSelect: () => {
            setGone("deleted");
            notify("Post deleted", { label: "Undo", run: () => setGone(null) });
          },
        },
      ]
    : [
        {
          label: saved ? "Unsave" : "Save",
          icon: SavedIcon,
          onSelect: toggleSave,
        },
        {
          label: "Copy link to post",
          icon: LinkIcon,
          onSelect: async () =>
            notify(
              (await copyLink()) ? "Link copied" : "Couldn't copy the link",
            ),
        },
        {
          label: `Unfollow ${first}`,
          icon: UnfollowIcon,
          onSelect: () => notify(`You unfollowed ${first}`),
        },
        {
          label: "Not interested",
          icon: EyeOffIcon,
          onSelect: () => setGone("hidden"),
        },
        {
          label: "Report post",
          icon: FlagIcon,
          danger: true,
          divide: true,
          onSelect: () =>
            notify("Thanks for telling us. We'll review this post."),
        },
      ];

  // Hidden or deleted: a slim card in its place (Undo brings it back).
  if (gone === "hidden")
    return (
      <div className="flex items-center justify-between gap-3 rounded-md bg-(--card) px-4 py-3">
        <p className="text-[0.8125rem] text-muted">
          Post hidden. You&apos;ll see fewer posts like this.
        </p>
        <button
          type="button"
          onClick={() => setGone(null)}
          className="shrink-0 rounded-md px-2.5 py-1 text-[0.8125rem] font-semibold text-foreground hover:bg-(--hover)"
        >
          Undo
        </button>
      </div>
    );
  if (gone === "deleted") return toast;

  // "See more" shows only when the text is really cut off at 3 lines.
  const measure = (el: HTMLElement | null) => {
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
        <ActionMenu items={menu} label="Post options" />
      </header>

      {/* Body */}
      <div className="mt-3">
        {post.title && (
          <h2 className="text-[0.9375rem]/6 font-semibold text-foreground">
            {post.title}
          </h2>
        )}
        {editing ? (
          // Edit post: the words in a box, then Cancel / Save.
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const next = draft.trim();
              if (!next) return;
              setText(next);
              setHtml(undefined);
              setEditing(false);
              notify("Post updated");
            }}
            className="mt-1"
          >
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="Edit your post"
              autoFocus
              rows={5}
              className="block w-full resize-y rounded-md border border-(--field-line) bg-(--card) px-3 py-2.5 text-sm/6 text-foreground outline-none focus:border-primary"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="h-8 rounded-md px-3.5 text-[0.8125rem] font-semibold text-foreground hover:bg-(--hover)"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!draft.trim() || draft.trim() === text}
                className="h-8 rounded-md bg-primary px-4 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover disabled:bg-primary/35"
              >
                Save
              </button>
            </div>
          </form>
        ) : html ? (
          // Formatted with the post editor (only its few formats get in).
          <div
            ref={measure}
            className={cn(
              "ftm-rich mt-1 text-sm/6 text-foreground/75",
              !more && "line-clamp-3",
            )}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <p
            ref={measure}
            className={cn(
              "mt-1 text-left text-sm/6 text-pretty [hyphens:auto] text-foreground/75 sm:text-justify sm:[text-justify:inter-word]",
              !more && "line-clamp-3",
            )}
          >
            {text}
          </p>
        )}
        {!editing && (cut || more) && (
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
        <PhotoGallery
          photos={post.photos}
          post={post}
          liked={liked}
          onLike={() => setLiked((l) => !l)}
          comments={comments}
          onComment={addComment}
          onShare={share}
          copied={copied}
        />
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
          label={fmt(comments.length)}
          name="Comments"
          word="Comment"
          icon={CommentIcon}
        />
        <Action
          onClick={share}
          label={copied ? "Link copied" : fmt(post.shares)}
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
          {comments.length === 0 && (
            <p className="text-sm text-muted">
              No comments yet. Start the conversation.
            </p>
          )}
          <ul className="space-y-4">
            {comments.map((c, k) => (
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
          <CommentBox onSend={addComment} className="mt-4" />
        </div>
      )}
      {toast}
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
