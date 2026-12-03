"use client";

import { useEffect, useRef, useState } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import dynamic from "next/dynamic";

import { plainText } from "@/components/dashboard/post-text";

// The editor runs in the browser only (it can't be pre-rendered).
const RichEditor = dynamic(
  () => import("@/components/dashboard/rich-editor").then((m) => m.RichEditor),
  {
    ssr: false,
    loading: () => <div className="min-h-44 flex-1 sm:min-h-64" />,
  },
);
import {
  CampaignsIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  NearMeIcon,
  ProfileIcon,
  PhotoIcon,
  ShareIcon,
  type IconComponent,
} from "@/components/icons";
import { useMe } from "@/lib/dashboard/me-store";
import { cn } from "@/lib/utils";

/*
 * "Create post". On phones a bottom sheet (like Facebook's): a grab handle;
 * Cancel, the title and Post; you with a "Public" chip; a big message box;
 * and "Add to your post" rows. On wider screens a centred modal (like
 * LinkedIn's): you with the chip and a close button; the big box (a small
 * editor with bold, italic, underline, lists and quotes); small
 * photo / location / campaign buttons; and a footer with Post. The page
 * behind dims and stops scrolling. Tap outside, Cancel, ✕ or Esc to close;
 * the text is kept.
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
  const picker = useRef<HTMLInputElement>(null);
  // Photos picked for this post, shown as previews (local URLs).
  const [photos, setPhotos] = useState<{ id: string; url: string }[]>([]);

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .map((f) => ({
        id: `${f.name}-${f.size}-${f.lastModified}`,
        url: URL.createObjectURL(f),
      }));
    setPhotos((ps) => [...ps, ...next].slice(0, 6));
  };
  const removePhoto = (id: string) =>
    setPhotos((ps) => {
      const gone = ps.find((x) => x.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return ps.filter((x) => x.id !== id);
    });
  const pickPhotos = () => picker.current?.click();

  // While open: no page scrolling behind, and Esc closes.
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const post = () => {
    // The photos stay in use by the new post, so they aren't revoked here.
    onPost?.(
      draft,
      photos.map((x) => x.url),
    );
    setDraft("");
    setPhotos([]);
    onClose();
  };
  const canPost = !!plainText(draft) || photos.length > 0;

  return (
    <div
      aria-hidden={!open}
      // Closed, the window is still in place (so it can animate) but it must
      // never catch clicks or focus: inert switches it off completely.
      inert={!open}
      className={cn("fixed inset-0 z-[60]", !open && "pointer-events-none")}
    >
      {/* Dimmed page behind */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-black/35 backdrop-blur-[6px] transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />

      <div className="pointer-events-none absolute inset-0 flex items-end sm:items-center sm:justify-center sm:p-6">
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Create post"
          className={cn(
            "flex h-[94dvh] w-full flex-col rounded-t-[18px] bg-(--card) pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[transform,opacity,visibility,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "sm:h-auto sm:max-h-[85vh] sm:w-[38rem] sm:rounded-[12px] sm:pb-0 sm:shadow-[0_24px_64px_rgb(0_0_0/0.25)]",
            open
              ? "pointer-events-auto visible translate-y-0 shadow-[0_-12px_40px_rgb(0_0_0/0.2)] sm:scale-100 sm:opacity-100"
              : // Closed: off screen, then fully hidden once the slide ends,
                // so no edge or shadow peeks out under the tab bar.
                "invisible translate-y-full shadow-none sm:translate-y-0 sm:scale-95 sm:opacity-0",
          )}
        >
          {/* Phones: grab handle, then Cancel · Create post · Post */}
          <span className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-foreground/15 sm:hidden" />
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
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />
              </svg>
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
                <div
                  key={ph.id}
                  className={cn(
                    "relative overflow-hidden rounded-[7px] bg-(--subtle)",
                    photos.length === 1 ? "aspect-[16/9]" : "aspect-square",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of a picked file */}
                  <img src={ph.url} alt="" className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(ph.id)}
                    aria-label="Remove photo"
                    className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/60 text-white hover:bg-black/75"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="m7 7 10 10M17 7 7 17" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
          <input
            ref={picker}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              addPhotos(e.target.files);
              e.target.value = "";
            }}
          />

          {/* Phones: "Add to your post" rows */}
          <div className="mx-4 mt-2 rounded-[10px] border border-(--line) sm:hidden">
            <p className="px-3.5 pt-2.5 text-xs font-semibold text-muted">
              Add to your post
            </p>
            <ul className="px-1 pb-1">
              <SheetRow
                icon={PhotoIcon}
                label="Photo"
                tint="text-foreground/60"
                onClick={pickPhotos}
              />
              <SheetRow
                icon={NearMeIcon}
                label="Location"
                tint="text-foreground/60"
              />
              <SheetRow
                icon={CampaignsIcon}
                label="Tag a campaign"
                tint="text-foreground/60"
              />
            </ul>
          </div>

          {/* Wider screens: "Add to your post" on its own row, with clear
              labelled buttons; then a footer with Post */}
          <div className="hidden flex-wrap items-center gap-2 border-t border-(--line) px-6 py-3 sm:flex">
            <span className="mr-1 text-xs font-medium text-muted">
              Add to your post
            </span>
            <ToolButton
              icon={PhotoIcon}
              label="Photo"
              tint="text-foreground/60"
              onClick={pickPhotos}
            />
            <ToolButton
              icon={NearMeIcon}
              label="Location"
              tint="text-foreground/60"
            />
            <ToolButton
              icon={CampaignsIcon}
              label="Campaign"
              tint="text-foreground/60"
            />
          </div>
          <footer className="hidden items-center justify-end border-t border-(--line) px-6 py-3 sm:flex">
            <PostButton disabled={!canPost} onClick={post} />
          </footer>
        </section>
      </div>
    </div>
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
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary pr-3 pl-4 text-[0.8125rem] font-semibold text-white transition-colors hover:bg-primary-hover disabled:bg-primary/35"
    >
      Post
      <ShareIcon className="size-3.5" />
    </button>
  );
}

function ToolButton({
  icon: Glyph,
  label,
  tint,
  onClick,
}: {
  icon: IconComponent;
  label: string;
  tint: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-(--field-line) px-3.5 text-[0.8125rem] font-medium text-foreground/80 transition-colors hover:bg-(--hover) hover:text-foreground"
    >
      <Glyph className={cn("size-[1.125rem]", tint)} />
      {label}
    </button>
  );
}

function SheetRow({
  icon: Glyph,
  label,
  tint,
  onClick,
}: {
  icon: IconComponent;
  label: string;
  tint: string;
  onClick?: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex h-11 w-full items-center gap-3 rounded-[7px] px-2.5 text-left text-sm text-foreground hover:bg-(--hover)"
      >
        <Glyph className={cn("size-[1.125rem]", tint)} />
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
