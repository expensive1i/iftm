"use client";

import { useRef, useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { Area, Choice, Input } from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { Sheet } from "@/components/dashboard/kit/sheet";
import { CloseIcon, PhotoIcon } from "@/components/icons";
import { STATES } from "@/lib/dashboard/campaigns";
import { updateMe, useMe } from "@/lib/dashboard/me-store";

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
    <Sheet
      open={open}
      onClose={onClose}
      label="Edit profile"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="max-h-[94dvh] sm:max-h-[88vh] sm:w-[34rem]"
    >
      {/* Phones: Cancel · title · Save */}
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
          <CloseIcon className="size-4" />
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
        <Button variant="ghost" size="md" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="md" className="px-5">
          Save
        </Button>
      </footer>
    </Sheet>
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
