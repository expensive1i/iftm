"use client";

import { useEffect, useRef, useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { Button } from "@/components/dashboard/kit/button";
import { PhotoThumb } from "@/components/dashboard/kit/photo-thumb";
import { Sheet } from "@/components/dashboard/kit/sheet";
import { usePhotoPicks } from "@/components/dashboard/kit/use-photo-picks";
import {
  CheckCircleIcon,
  ChevronDownIcon,
  CloseIcon,
  GroupsIcon,
  NearMeIcon,
  PhotoIcon,
  ShareIcon,
} from "@/components/icons";
import { call, createPost } from "@/lib/api";
import { refreshUser } from "@/lib/auth/session";
import { useMe } from "@/lib/dashboard/me-store";
import { useMyGroups } from "@/lib/groups/mine";
import { toPost, type LivePost } from "@/lib/posts/live";
import { cn } from "@/lib/utils";

/** The API's limits for one post. */
const MOST_PHOTOS = 10;
const MOST_WORDS = 20000;

/** Where a post goes: everyone (no id) or one of your groups. */
export type Place = { id?: number; name: string };
const ANYONE: Place = { name: "Anyone" };

/*
 * "Create post", in the shared Sheet: on phones a bottom sheet with Cancel,
 * the title and Post; on wider screens a centred window with a footer. You,
 * with a chip for where it goes (anyone, or one of your groups); a big
 * message box; and photos. Closing keeps what you wrote, and so does a post
 * that couldn't be sent.
 */
export function PostSheet({
  open,
  onClose,
  draft,
  setDraft,
  group,
  onPosted,
}: {
  open: boolean;
  onClose: () => void;
  /** The post being written. */
  draft: string;
  setDraft: (v: string) => void;
  /** On a group's page: posts go there. */
  group?: Place;
  onPosted: (post: LivePost, to: Place) => void;
}) {
  const me = useMe().person;
  const pics = usePhotoPicks(MOST_PHOTOS);
  const { photos } = pics;
  const [picked, setPicked] = useState(ANYONE);
  const to = group ?? picked;
  const box = useRef<HTMLTextAreaElement>(null);
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  // Stops a double click posting twice, before `busy` is even drawn.
  const sending = useRef(false);

  // Ready to type once the window has slid in.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(
      () => box.current?.focus({ preventScroll: true }),
      320,
    );
    return () => window.clearTimeout(t);
  }, [open]);

  const post = async () => {
    if (sending.current || !draft.trim()) return;
    sending.current = true;
    setBusy(true);
    setProblem(undefined);
    const r = await call(
      createPost({
        body: {
          content: draft.trim(),
          group_id: to.id,
          images: photos.length ? photos.map((x) => x.file) : undefined,
        },
      }),
    );
    sending.current = false;
    setBusy(false);
    if (!r.ok)
      return setProblem(
        r.status === 413
          ? "Those photos are too large. Try smaller or fewer ones."
          : r.status === 0 || r.status >= 500
            ? // It may have gone through before the connection dropped.
              "We didn’t get an answer. Check your profile before you try again, in case it was posted."
            : r.message,
      );
    setDraft("");
    pics.clear();
    setPicked(ANYONE);
    onClose();
    void refreshUser();
    onPosted(toPost(r.body.data), to);
  };

  const postButton = (
    <Button
      size="md"
      // A post needs words; photos alone can't be sent.
      disabled={!draft.trim() || busy}
      onClick={() => void post()}
      className="pr-3"
    >
      {busy ? "Posting…" : "Post"}
      <ShareIcon className="size-3.5" />
    </Button>
  );
  const photoButton = (
    <Button
      variant="outline"
      size="md"
      onClick={pics.open}
      disabled={pics.full}
      className="gap-2 px-3.5 font-medium text-foreground/80"
    >
      <PhotoIcon className="size-[1.125rem] text-foreground/60" />
      {photos.length ? `Photos ${photos.length}/${MOST_PHOTOS}` : "Add photos"}
    </Button>
  );

  return (
    <Sheet
      open={open}
      onClose={onClose}
      label="Create post"
      className="h-[94dvh] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:h-auto sm:max-h-[85vh] sm:w-[38rem] sm:pb-0"
    >
      {/* Phones: Cancel · Create post · Post */}
      <header className="flex items-center justify-between px-4 pt-2 pb-3 sm:hidden">
        <button
          type="button"
          onClick={onClose}
          className="rounded-[7px] px-1 py-1.5 text-sm text-foreground/70"
        >
          Cancel
        </button>
        <h2 className="text-[0.9375rem] font-semibold text-foreground">
          Create post
        </h2>
        {postButton}
      </header>

      {/* You, with the chip for where it goes; on wider screens a ✕ too */}
      <div className="flex items-center gap-3 border-t border-(--line) px-4 pt-3 sm:border-t-0 sm:px-6 sm:pt-5">
        <Avatar person={me} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <Name
            person={me}
            className="text-[0.9375rem] font-semibold text-foreground"
          />
          <PlacePicker value={to} onChange={setPicked} fixed={!!group} />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="hidden size-9 shrink-0 place-items-center self-start rounded-full text-foreground/60 hover:bg-(--hover) hover:text-foreground sm:grid"
        >
          <CloseIcon className="size-5" strokeWidth={1.8} />
        </button>
      </div>

      <textarea
        ref={box}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        readOnly={busy}
        maxLength={MOST_WORDS}
        aria-label="Write a post"
        placeholder="Share what you found out about public money…"
        className={cn(
          "w-full flex-1 resize-none bg-transparent px-4 py-4 text-base/7 text-foreground outline-none placeholder:text-foreground/45 sm:px-6",
          photos.length ? "min-h-28 sm:min-h-36" : "min-h-44 sm:min-h-60",
        )}
      />

      {/* Picked photos, with a ✕ on each */}
      {photos.length > 0 && (
        <div className="grid max-h-56 shrink-0 grid-cols-4 gap-2 overflow-y-auto px-4 pb-3 sm:grid-cols-5 sm:px-6">
          {photos.map((ph) => (
            <PhotoThumb
              key={ph.id}
              src={ph.url}
              onRemove={() => pics.remove(ph.id)}
              className="aspect-square rounded-[7px]"
            />
          ))}
        </div>
      )}
      <input {...pics.inputProps} />
      {problem && (
        <p
          role="alert"
          className="px-4 pb-3 text-[0.8125rem] text-primary sm:px-6"
        >
          {problem}
        </p>
      )}

      <footer className="flex items-center justify-between border-t border-(--line) px-4 pt-3 sm:px-6 sm:pb-3">
        {photoButton}
        <span className="hidden sm:block">{postButton}</span>
      </footer>
    </Sheet>
  );
}

/**
 * The chip under your name ("Post to anyone ▾"): opens a small menu to post
 * to anyone or to one of your groups.
 */
function PlacePicker({
  value,
  onChange,
  fixed,
}: {
  value: Place;
  onChange: (p: Place) => void;
  /** Always this place (a group's own page). */
  fixed?: boolean;
}) {
  const groups = useMyGroups() ?? [];
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);

  const chip = value.id ? value.name : "Post to anyone";
  const look =
    "inline-flex max-w-56 items-center gap-1 rounded-full border border-(--field-line) py-0.5 pr-2 pl-2.5 text-xs font-medium text-foreground/75";
  // Nothing to choose between.
  if (fixed || !groups.length)
    return (
      <span className={look}>
        <span className="truncate">{chip}</span>
      </span>
    );

  const places = [
    { ...ANYONE, note: "Everyone, on or off the app" },
    ...groups.map((g) => ({
      id: g.id,
      name: g.name,
      note: g.private ? "Private group" : "Public group",
    })),
  ];

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          look,
          "transition-colors hover:bg-(--hover) hover:text-foreground",
        )}
      >
        <span className="truncate">{chip}</span>
        <ChevronDownIcon
          className={cn(
            "size-3.5 shrink-0 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Where to post"
          className="absolute top-full left-0 z-10 mt-1.5 max-h-64 w-60 overflow-y-auto rounded-[10px] bg-(--card) p-1 shadow-[0_16px_40px_rgb(0_0_0/0.18)] ring-1 ring-(--line)"
        >
          <p className="px-2 pt-1.5 pb-0.5 text-[0.5625rem] font-semibold tracking-wider text-muted uppercase">
            Where should it go?
          </p>
          {places.map((p) => (
            <Choice
              key={p.id ?? "anyone"}
              on={value.id === p.id}
              onClick={() => {
                onChange({ id: p.id, name: p.name });
                setOpen(false);
              }}
              title={p.name}
              note={p.note}
              media={
                p.id ? (
                  <GroupsIcon className="size-3.5" />
                ) : (
                  <NearMeIcon className="size-3.5" />
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Choice({
  on,
  onClick,
  title,
  note,
  media,
}: {
  on: boolean;
  onClick: () => void;
  title: string;
  note: string;
  media: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={on}
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-[7px] px-2 py-1.5 text-left hover:bg-(--hover)"
    >
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--hover) text-foreground/70">
        {media}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-medium text-foreground">
          {title}
        </span>
        <span className="block truncate text-[0.6875rem] text-muted">
          {note}
        </span>
      </span>
      {on && (
        <CheckCircleIcon active className="size-4 shrink-0 text-primary" />
      )}
    </button>
  );
}
