"use client";

import { useEffect, useRef, useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { Area, Choice, Input } from "@/components/dashboard/form-bits";
import { PhotoIcon } from "@/components/icons";
import { STATES } from "@/lib/dashboard/campaigns";
import { updateMe, useMe } from "@/lib/dashboard/me-store";
import { cn } from "@/lib/utils";

/*
 * Edit profile: a centred window on computers and tablets, a tall sheet
 * from the bottom on phones (Cancel · Edit profile · Save at the top, like
 * a phone app). Your photo (change or reset), name, what you do, your town
 * and state, a short bio and a link. Save updates you everywhere at once.
 */
const ROLES = [
  "Citizen tracker",
  "Journalist",
  "Budget analyst",
  "Community leader",
  "Student",
  "Civil society",
  "Public official",
  "Other",
];

export function EditProfile({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { person, bio, website } = useMe();
  const [town, state] = splitPlace(person.place);
  const [v, setV] = useState({
    name: person.name,
    role: person.role,
    town,
    state,
    bio,
    website,
    photo: person.photo,
  });
  const [error, setError] = useState<string | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const put = (patch: Partial<typeof v>) => setV((s) => ({ ...s, ...patch }));

  // Each time it opens, start from what's saved.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setV({
        name: person.name,
        role: person.role,
        town,
        state,
        bio,
        website,
        photo: person.photo,
      });
      setError(null);
    }
  }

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

  const save = () => {
    if (v.name.trim().length < 2) {
      setError("Add your name.");
      return;
    }
    updateMe({
      person: {
        name: v.name.trim(),
        role: v.role,
        place: [v.town.trim(), v.state].filter(Boolean).join(", "),
        photo: v.photo,
      },
      bio: v.bio.trim(),
      website: v.website.trim(),
    });
    onClose();
  };

  const preview = { ...person, name: v.name || person.name, photo: v.photo };

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cn("fixed inset-0 z-[60]", !open && "pointer-events-none")}
    >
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
        <form
          role="dialog"
          aria-modal="true"
          aria-label="Edit profile"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className={cn(
            "flex max-h-[94dvh] w-full flex-col rounded-t-[18px] bg-(--card) pb-[env(safe-area-inset-bottom)] transition-[transform,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "sm:max-h-[88vh] sm:w-[34rem] sm:rounded-[12px] sm:pb-0 sm:shadow-[0_24px_64px_rgb(0_0_0/0.25)]",
            open
              ? "pointer-events-auto visible translate-y-0 sm:scale-100 sm:opacity-100"
              : "invisible translate-y-full sm:translate-y-0 sm:scale-95 sm:opacity-0",
          )}
        >
          {/* Phones: handle, then Cancel · title · Save */}
          <span className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-foreground/15 sm:hidden" />
          <header className="flex shrink-0 items-center justify-between border-b border-(--line) px-4 py-3 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-foreground/70 sm:hidden"
            >
              Cancel
            </button>
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              Edit profile
            </h2>
            <button
              type="submit"
              className="text-sm font-semibold text-primary sm:hidden"
            >
              Save
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="hidden size-8 place-items-center rounded-full text-foreground/60 hover:bg-(--hover) hover:text-foreground sm:grid"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                aria-hidden
                className="size-4"
              >
                <path d="M7 7l10 10M17 7 7 17" />
              </svg>
            </button>
          </header>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
            {/* Photo */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => picker.current?.click()}
                aria-label="Change photo"
                className="group relative shrink-0 rounded-full"
              >
                <Avatar person={preview} size="xl" className="size-20" />
                <span className="absolute inset-0 grid place-items-center rounded-full bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <PhotoIcon className="size-5" />
                </span>
                <span className="absolute right-0 bottom-0 grid size-7 place-items-center rounded-full bg-primary text-white ring-2 ring-(--card)">
                  <PhotoIcon className="size-3.5" />
                </span>
              </button>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  Profile photo
                </p>
                <p className="text-xs text-muted">
                  A clear photo helps people trust your reports.
                </p>
                <div className="mt-1.5 flex gap-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => picker.current?.click()}
                    className="text-primary"
                  >
                    Upload photo
                  </button>
                  {v.photo && (
                    <button
                      type="button"
                      onClick={() => put({ photo: undefined })}
                      className="text-muted hover:text-foreground"
                    >
                      Use avatar
                    </button>
                  )}
                </div>
              </div>
              <input
                ref={picker}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f?.type.startsWith("image/"))
                    put({ photo: URL.createObjectURL(f) });
                  e.target.value = "";
                }}
              />
            </div>

            <Input
              label="Full name"
              required
              value={v.name}
              onChange={(e) => {
                put({ name: e.target.value });
                setError(null);
              }}
              error={error ?? undefined}
              maxLength={50}
              autoComplete="name"
            />
            <Input
              label="Username"
              value={person.handle}
              prefix="@"
              readOnly
              hint="Your username can't be changed."
              tabIndex={-1}
              className="[&_input]:cursor-default [&_input]:text-muted [&_input]:focus:border-(--field-line)"
            />
            <Choice
              label="What you do"
              options={ROLES}
              value={v.role}
              onChange={(role) => put({ role })}
              searchable={false}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Town or city"
                placeholder="e.g. Minna"
                value={v.town}
                onChange={(e) => put({ town: e.target.value })}
                autoComplete="address-level2"
              />
              <Choice
                label="State"
                options={STATES}
                placeholder="Choose a state"
                value={v.state}
                onChange={(state) => put({ state })}
              />
            </div>
            <Area
              label="Bio"
              rows={3}
              placeholder="What you track and why."
              value={v.bio}
              onChange={(e) => put({ bio: e.target.value })}
              maxLength={160}
              counter
            />
            <Input
              label="Website or link"
              type="url"
              inputMode="url"
              placeholder="https://"
              value={v.website}
              onChange={(e) => put({ website: e.target.value })}
            />
          </div>

          {/* Computers: Cancel / Save at the bottom */}
          <footer className="hidden shrink-0 justify-end gap-2 border-t border-(--line) px-6 py-3 sm:flex">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-full px-4 text-[0.8125rem] font-semibold text-foreground/70 hover:bg-(--hover)"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-full bg-primary px-5 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover"
            >
              Save
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}

/** "Minna, Niger" → ["Minna", "Niger"] (the state only if it's a real one). */
function splitPlace(place: string): [string, string] {
  const parts = place.split(",").map((x) => x.trim());
  const last = parts.at(-1) ?? "";
  if (parts.length > 1 && (STATES as readonly string[]).includes(last))
    return [parts.slice(0, -1).join(", "), last];
  if ((STATES as readonly string[]).includes(last)) return ["", last];
  return [place, ""];
}
