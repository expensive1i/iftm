"use client";

import Link from "next/link";
import { useState } from "react";

import { ActionMenu, type MenuItem } from "@/components/dashboard/action-menu";
import { Avatar, Name } from "@/components/dashboard/avatar";
import { LogInToComment } from "@/components/dashboard/campaign-comments";
import { CommentBox } from "@/components/dashboard/comment-box";
import { CommentList } from "@/components/dashboard/comments";
import { Button } from "@/components/dashboard/kit/button";
import { useConfirm } from "@/components/dashboard/kit/use-confirm";
import { Linked } from "@/components/dashboard/linked";
import { PersonLink } from "@/components/dashboard/person-link";
import { PhotoGallery } from "@/components/dashboard/photo-gallery";
import { useToast } from "@/components/dashboard/toast";
import {
  CommentIcon,
  EditIcon,
  EyeOffIcon,
  FlagIcon,
  HeartIcon,
  LinkIcon,
  SavedIcon,
  ShareIcon,
  TrashIcon,
  type IconComponent,
} from "@/components/icons";
import { useComments } from "@/hooks/use-comments";
import { useReactions } from "@/hooks/use-reactions";
import {
  call,
  deletePost,
  flagContent,
  recordShare,
  updatePost,
} from "@/lib/api";
import { refreshUser, useSession } from "@/lib/auth/session";
import { short } from "@/lib/people/live";
import { postText, toPost, type LivePost } from "@/lib/posts/live";
import { cn } from "@/lib/utils";

/*
 * A post, on a plain white panel: who, when and where; the words (cut at
 * three lines, with "See more"); photos; and like / comment / share / save
 * under a fine line. Comments load when you open them. The ⋯ menu edits or
 * deletes your own posts and hides or reports other people's. With `full`
 * (a post on its own page) nothing is cut and the comments are open.
 */
export function PostCard({
  post: given,
  full,
  onDeleted,
}: {
  post: LivePost;
  full?: boolean;
  onDeleted?: () => void;
}) {
  const { status } = useSession();
  // Yours may change here, by editing it.
  const [post, setPost] = useState(given);
  const mine = useReactions("post", post.id, given);
  const [open, setOpen] = useState(!!full);
  const [viewing, setViewing] = useState(false);
  const comments = useComments(
    open || viewing ? { type: "post", id: post.id } : null,
    mine.commented,
  );
  const [shares, setShares] = useState(given.shares);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [toast, notify] = useToast();
  const [confirm, ask] = useConfirm();

  const link = () => `${window.location.origin}/posts/${post.publicId}`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link());
      return true;
    } catch {
      return false; /* clipboard blocked */
    }
  };
  /** Count it as a share (the API only counts people who are signed in). */
  const shared = async () => {
    if (status !== "in") return;
    const r = await call(recordShare({ body: { type: "post", id: post.id } }));
    if (r.ok) setShares(r.body.data.shares_count);
  };
  const share = async () => {
    try {
      // Phones: the system share sheet. Computers: copy the link.
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: post.author.name, url: link() });
        return void shared();
      }
    } catch {
      return; /* share cancelled */
    }
    if (!(await copyLink())) return notify("Couldn't copy the link");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    void shared();
  };

  const remove = async () => {
    const r = await call(
      deletePost({ path: { id: post.id } }),
      "We couldn’t delete your post. Please try again.",
    );
    if (!r.ok) return notify(r.message);
    void refreshUser();
    onDeleted?.();
  };
  const report = async () => {
    const r = await call(
      flagContent({ body: { type: "post", id: post.id } }),
      "We couldn’t send your report. Please try again.",
    );
    notify(r.ok ? "Thanks for telling us. We'll review this post." : r.message);
  };

  const save: MenuItem = {
    label: mine.saved ? "Unsave" : "Save",
    icon: SavedIcon,
    onSelect: () => void mine.save(),
  };
  const copy: MenuItem = {
    label: "Copy link to post",
    icon: LinkIcon,
    onSelect: async () =>
      notify((await copyLink()) ? "Link copied" : "Couldn't copy the link"),
  };
  const menu: MenuItem[] = post.mine
    ? [
        {
          label: "Edit post",
          icon: EditIcon,
          onSelect: () => setEditing(true),
        },
        copy,
        save,
        {
          label: "Delete post",
          icon: TrashIcon,
          danger: true,
          divide: true,
          onSelect: () =>
            ask("Delete this post?", () => void remove(), {
              body: "It will be gone for everyone. You can’t undo this.",
              yes: "Delete",
            }),
        },
      ]
    : [
        save,
        copy,
        {
          label: "Hide post",
          icon: EyeOffIcon,
          onSelect: () => setHidden(true),
        },
        {
          label: "Report post",
          icon: FlagIcon,
          danger: true,
          divide: true,
          onSelect: () =>
            mine.ready() &&
            ask("Report this post?", () => void report(), {
              body: "Our team will check it.",
              yes: "Report",
            }),
        },
      ];

  // Hidden: a slim card in its place (Undo brings it back).
  if (hidden)
    return (
      <div className="flex items-center justify-between gap-3 rounded-md bg-(--card) px-4 py-2">
        <p className="text-[0.8125rem] text-muted">Post hidden for now.</p>
        <Button variant="ghost" size="sm" onClick={() => setHidden(false)}>
          Undo
        </Button>
      </div>
    );

  return (
    <article className="rounded-md bg-(--card) px-4 pt-3 pb-2">
      <header className="flex items-center gap-2.5">
        <PersonLink person={post.author}>
          <Avatar person={post.author} size="sm" />
        </PersonLink>
        <div className="min-w-0 flex-1">
          <PersonLink person={post.author} className="hover:underline">
            <Name
              person={post.author}
              className="text-sm font-semibold text-foreground"
            />
          </PersonLink>
          <p className="text-xs text-muted">
            <Link href={`/posts/${post.publicId}`} className="hover:underline">
              {post.time}
            </Link>
            {post.place && ` · ${post.place}`}
          </p>
        </div>
        <ActionMenu items={menu} label="Post options" />
      </header>

      {editing ? (
        <EditPost
          post={post}
          onClose={() => setEditing(false)}
          onSaved={(p) => {
            setPost(p);
            setEditing(false);
            notify("Post updated");
          }}
        />
      ) : (
        <Words text={post.text} full={full} />
      )}

      {post.photos.length > 0 && (
        <PhotoGallery
          photos={post.photos}
          beside={{
            post,
            reactions: mine,
            comments,
            commentCount: mine.comments,
            canComment: status === "in",
            onShare: () => void share(),
            shares,
            copied,
            onOpen: () => setViewing(true),
          }}
        />
      )}

      <footer className="mt-3 -mb-1 flex items-center gap-0.5 border-t border-(--line) pt-1.5 [&>*:first-child]:-ml-2">
        <Action
          onClick={() => void mine.like()}
          pressed={mine.liked}
          label={short(mine.likes)}
          word="Like"
          icon={HeartIcon}
          className={cn(mine.liked && "text-primary hover:text-primary")}
        />
        <Action
          onClick={() => setOpen((o) => !o)}
          pressed={open}
          label={short(mine.comments)}
          word="Comment"
          icon={CommentIcon}
        />
        <Action
          onClick={() => void share()}
          label={copied ? "Link copied" : short(shares)}
          word={copied ? "" : "Share"}
          icon={ShareIcon}
        />
        <button
          type="button"
          aria-label={mine.saved ? "Saved" : "Save"}
          aria-pressed={mine.saved}
          onClick={() => void mine.save()}
          className={cn(
            "ml-auto grid size-8 place-items-center rounded-[7px] text-foreground/60 hover:bg-(--hover) hover:text-foreground",
            mine.saved && "text-primary hover:text-primary",
          )}
        >
          <SavedIcon active={mine.saved} className="size-4" />
        </button>
      </footer>
      {mine.problem && (
        <p role="alert" className="mt-2 pb-1 text-[0.8125rem] text-primary">
          {mine.problem}
        </p>
      )}

      {open && (
        <div className="ftm-rise mt-2 border-t border-(--line) pt-4 pb-2">
          {status === "in" && (
            <CommentBox onSend={comments.send} className="mb-4" />
          )}
          <CommentList comments={comments} />
          {status === "out" && (
            <LogInToComment next={`/posts/${post.publicId}`} />
          )}
        </div>
      )}
      {toast}
      {confirm}
    </article>
  );
}

/** The words, cut at three lines until "See more". */
function Words({ text, full }: { text: string; full?: boolean }) {
  const [more, setMore] = useState(!!full);
  const [cut, setCut] = useState(false);

  // "See more" shows only when the text is really cut off.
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
    <div className="mt-3">
      <p
        ref={measure}
        className={cn(
          "text-sm/6 [overflow-wrap:anywhere] whitespace-pre-line text-foreground/75",
          !more && "line-clamp-3",
        )}
      >
        {/* Cut short, empty lines would only take up the room. */}
        <Linked tags text={more ? text : text.replace(/\n+/g, "\n")} />
      </p>
      {!full && (cut || more) && (
        <button
          type="button"
          onClick={() => setMore((m) => !m)}
          className="mt-0.5 text-[0.8125rem] font-semibold text-foreground"
        >
          {more ? "Show less" : "See more"}
        </button>
      )}
    </div>
  );
}

/** Edit your post: the words in a box, then Cancel / Save. */
function EditPost({
  post,
  onClose,
  onSaved,
}: {
  post: LivePost;
  onClose: () => void;
  onSaved: (post: LivePost) => void;
}) {
  const [draft, setDraft] = useState(post.raw);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();

  const save = async () => {
    setBusy(true);
    setProblem(undefined);
    const r = await call(
      updatePost({
        path: { id: post.id },
        // Its photos stay as they are.
        body: { content: draft.trim(), keep_images: post.photoPaths },
      }),
      "We couldn’t save your changes. Please try again.",
    );
    setBusy(false);
    if (r.ok) onSaved(toPost(r.body.data));
    else setProblem(r.message);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy && draft.trim()) void save();
      }}
      className="mt-3"
    >
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        aria-label="Edit your post"
        autoFocus
        rows={5}
        maxLength={20000}
        className="block w-full resize-y rounded-md border border-(--field-line) bg-(--card) px-3 py-2.5 text-sm/6 text-foreground outline-none focus:border-primary"
      />
      {problem && (
        <p role="alert" className="mt-2 text-[0.8125rem] text-primary">
          {problem}
        </p>
      )}
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={
            busy || !draft.trim() || postText(draft) === postText(post.raw)
          }
        >
          {busy ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
}

function Action({
  icon: Glyph,
  label,
  word,
  onClick,
  pressed,
  className,
}: {
  icon: IconComponent;
  label: string;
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
