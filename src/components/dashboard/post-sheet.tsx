"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { Button } from "@/components/dashboard/kit/button";
import { PhotoThumb } from "@/components/dashboard/kit/photo-thumb";
import { Sheet } from "@/components/dashboard/kit/sheet";
import { usePhotoPicks } from "@/components/dashboard/kit/use-photo-picks";
import { plainText } from "@/components/dashboard/post-text";
import {
  CampaignsIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  CloseIcon,
  NearMeIcon,
  PhotoIcon,
  ProfileIcon,
  ShareIcon,
  type IconComponent,
} from "@/components/icons";
import { useMe } from "@/lib/dashboard/me-store";
import { cn } from "@/lib/utils";

// The editor runs in the browser only (it can't be pre-rendered).
const RichEditor = dynamic(
  () => import("@/components/dashboard/rich-editor").then((m) => m.RichEditor),
  {
    ssr: false,
    loading: () => <div className="min-h-44 flex-1 sm:min-h-64" />,
  },
);

/*
 * "Create post", in the shared Sheet: on phones a bottom sheet (like
 * Facebook's) with Cancel, the title and Post; you with a "Post to anyone"
 * chip; a big message box; and "Add to your post" rows. On wider screens a
 * centred window (like LinkedIn's): you with the chip and a ✕; the editor
 * (bold, italic, underline, lists, quotes); labelled photo / location /
 * campaign buttons; and a footer with Post. Closing keeps the text.
 */
export function PostSheet({
  open,
  onClose,
  draft,
  setDraft,
  onPost,
}: {
  open: boolean;
  onClose: () => void;
  /** The post being written, as HTML ("" when empty). */
  draft: string;
  setDraft: (v: string) => void;
  /** Publish: the formatted text and the picked photos. */
  onPost?: (html: string, photos: string[]) => void;
}) {
  // You, as you've set yourself up in Edit profile.
  const me = useMe().person;
  const pics = usePhotoPicks(6);
  const { photos } = pics;

  const post = () => {
    onPost?.(
      draft,
      photos.map((x) => x.url),
    );
    setDraft("");
    // The photos stay in use by the new post, so their URLs aren't freed.
    pics.clear(false);
    onClose();
  };
  const canPost = !!plainText(draft) || photos.length > 0;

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
        <PostButton disabled={!canPost} onClick={post} />
      </header>

      {/* You, with the audience chip; on wider screens a ✕ too */}
      <div className="flex items-center gap-3 border-t border-(--line) px-4 pt-3 sm:border-t-0 sm:px-6 sm:pt-5">
        <Avatar person={me} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <Name
            person={me}
            className="text-[0.9375rem] font-semibold text-foreground"
          />
          <AudiencePicker />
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

      <RichEditor
        value={draft}
        onChange={setDraft}
        focus={open}
        placeholder="Share what you found out about public money…"
        className={cn(
          "text-base/7 text-foreground sm:text-lg/8",
          photos.length ? "min-h-24 sm:min-h-32" : "min-h-44 sm:min-h-64",
        )}
      />

      {/* Picked photos, with a ✕ on each */}
      {photos.length > 0 && (
        <div
          className={cn(
            "grid gap-2 px-4 pb-3 sm:px-6",
            photos.length === 1 ? "grid-cols-1" : "grid-cols-3",
          )}
        >
          {photos.map((ph) => (
            <PhotoThumb
              key={ph.id}
              src={ph.url}
              onRemove={() => pics.remove(ph.id)}
              className={cn(
                "rounded-[7px]",
                photos.length === 1 ? "aspect-[16/9]" : "aspect-square",
              )}
            />
          ))}
        </div>
      )}
      <input {...pics.inputProps} />

      {/* Phones: "Add to your post" rows */}
      <div className="mx-4 mt-2 rounded-[10px] border border-(--line) sm:hidden">
        <p className="px-3.5 pt-2.5 text-xs font-semibold text-muted">
          Add to your post
        </p>
        <ul className="px-1 pb-1">
          <SheetRow icon={PhotoIcon} label="Photo" onClick={pics.open} />
          <SheetRow icon={NearMeIcon} label="Location" />
          <SheetRow icon={CampaignsIcon} label="Tag a campaign" />
        </ul>
      </div>

      {/* Wider screens: "Add to your post" on its own row, with clear
          labelled buttons; then a footer with Post */}
      <div className="hidden flex-wrap items-center gap-2 border-t border-(--line) px-6 py-3 sm:flex">
        <span className="mr-1 text-xs font-medium text-muted">
          Add to your post
        </span>
        <ToolButton icon={PhotoIcon} label="Photo" onClick={pics.open} />
        <ToolButton icon={NearMeIcon} label="Location" />
        <ToolButton icon={CampaignsIcon} label="Campaign" />
      </div>
      <footer className="hidden items-center justify-end border-t border-(--line) px-6 py-3 sm:flex">
        <PostButton disabled={!canPost} onClick={post} />
      </footer>
    </Sheet>
  );
}

function PostButton({
  disabled,
  onClick,
}: {
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <Button size="md" disabled={disabled} onClick={onClick} className="pr-3">
      Post
      <ShareIcon className="size-3.5" />
    </Button>
  );
}

function ToolButton({
  icon: Glyph,
  label,
  onClick,
}: {
  icon: IconComponent;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Button
      variant="outline"
      size="md"
      onClick={onClick}
      className="gap-2 px-3.5 font-medium text-foreground/80"
    >
      <Glyph className="size-[1.125rem] text-foreground/60" />
      {label}
    </Button>
  );
}

function SheetRow({
  icon: Glyph,
  label,
  onClick,
}: {
  icon: IconComponent;
  label: string;
  onClick?: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex h-11 w-full items-center gap-3 rounded-[7px] px-2.5 text-left text-sm text-foreground hover:bg-(--hover)"
      >
        <Glyph className="size-[1.125rem] text-foreground/60" />
        {label}
      </button>
    </li>
  );
}

/* Who can see the post. */
const AUDIENCES = [
  {
    key: "anyone",
    label: "Anyone",
    chip: "Post to anyone",
    note: "Everyone, on or off the app",
    icon: NearMeIcon,
  },
  {
    key: "followers",
    label: "Followers",
    chip: "Followers only",
    note: "Only people who follow you",
    icon: ProfileIcon,
  },
] as const;

/**
 * The audience chip under your name ("Post to anyone ▾"): opens a small
 * menu to post to anyone or to your followers only.
 */
function AudiencePicker() {
  const [value, setValue] = useState("anyone");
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

  const chip = AUDIENCES.find((a) => a.key === value)?.chip ?? "";

  const pick = (v: string) => {
    setValue(v);
    setOpen(false);
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex max-w-56 items-center gap-1 rounded-full border border-(--field-line) py-0.5 pr-2 pl-2.5 text-xs font-medium text-foreground/75 transition-colors hover:bg-(--hover) hover:text-foreground"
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
          aria-label="Who can see this post"
          className="absolute top-full left-0 z-10 mt-1.5 w-60 overflow-hidden rounded-[10px] bg-(--card) p-1 shadow-[0_16px_40px_rgb(0_0_0/0.18)] ring-1 ring-(--line)"
        >
          <p className="px-2 pt-1.5 pb-0.5 text-[0.5625rem] font-semibold tracking-wider text-muted uppercase">
            Who can see this?
          </p>
          {AUDIENCES.map((a) => (
            <Choice
              key={a.key}
              on={value === a.key}
              onClick={() => pick(a.key)}
              title={a.label}
              note={a.note}
              media={<a.icon className="size-3.5" />}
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
