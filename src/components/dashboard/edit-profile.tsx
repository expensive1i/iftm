"use client";

import { useEffect, useRef, useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { Area, Choice, Input } from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { Sheet } from "@/components/dashboard/kit/sheet";
import { CloseIcon, PhotoIcon } from "@/components/icons";
import { usePlaces } from "@/hooks/use-places";
import { call, updateMe, type Me } from "@/lib/api";
import { setUser, useSession } from "@/lib/auth/session";
import { useMe } from "@/lib/dashboard/me-store";
import { SOCIALS, type SocialKey } from "@/lib/people/live";

/*
 * Edit profile: a centred window on computers and tablets, a tall sheet
 * from the bottom on phones (Cancel · Edit profile · Save at the top, like
 * a phone app). Your photo, name, bio, state and LGA, and links. Save sends
 * it to the API, then you change everywhere at once.
 */
type Values = {
  first_name: string;
  last_name: string;
  about_me: string;
  /** As the API's numbers; "" is none. */
  state: string;
  lga: string;
} & Record<SocialKey, string>;

const start = (u: Me | null): Values => ({
  first_name: u?.first_name ?? "",
  last_name: u?.last_name ?? "",
  about_me: u?.about_me ?? "",
  state: u?.state_id ? String(u.state_id) : "",
  lga: u?.lga_id ? String(u.lga_id) : "",
  facebook: u?.facebook ?? "",
  twitter: u?.twitter ?? "",
  instagram: u?.instagram ?? "",
  youtube: u?.youtube ?? "",
});

/** "facebook.com/me" → "https://facebook.com/me". */
const webAddress = (x: string) => {
  const url = x.trim();
  return !url || /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

type Option = { value: string; label: string };
const nameOf = (list: Option[], id: string) =>
  list.find((x) => x.value === id)?.label ?? "";
const idOf = (list: Option[], name: string) =>
  list.find((x) => x.label === name)?.value ?? "";

export function EditProfile({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const session = useSession();
  const user = session.status === "in" ? session.user : null;
  const { person } = useMe();
  const [v, setV] = useState(() => start(user));
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const put = (patch: Partial<Values>) => {
    setV((s) => ({ ...s, ...patch }));
    setErrors({});
  };
  const { states, lgas } = usePlaces(
    open ? user?.country_id : undefined,
    Number(v.state) || undefined,
  );

  // Free the preview when it changes or this goes away.
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.url);
    },
    [photo],
  );

  // Each time it opens, start from what's saved.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setV(start(user));
      setPhoto(null);
      setErrors({});
      setProblem(undefined);
    }
  }

  const save = async () => {
    if (busy) return;
    const first = v.first_name.trim();
    const last = v.last_name.trim();
    if (!first || !last)
      return setErrors({
        ...(!first && { first_name: "Add your first name." }),
        ...(!last && { last_name: "Add your last name." }),
      });
    setBusy(true);
    setProblem(undefined);
    const r = await call(
      updateMe({
        body: {
          first_name: first,
          last_name: last,
          about_me: v.about_me.trim(),
          state_id: Number(v.state) || undefined,
          lga_id: Number(v.lga) || undefined,
          // Only links you changed, so an old odd one can't block saving.
          ...Object.fromEntries(
            SOCIALS.flatMap(([key]) =>
              v[key] === (user?.[key] ?? "") ? [] : [[key, webAddress(v[key])]],
            ),
          ),
          profile_image: photo?.file,
        },
      }),
      "We couldn’t save your profile. Please try again.",
    );
    setBusy(false);
    if (!r.ok) {
      setErrors({
        ...r.fields,
        ...(r.fields.state_id && { state: r.fields.state_id }),
        ...(r.fields.lga_id && { lga: r.fields.lga_id }),
      });
      return setProblem(
        r.status === 413
          ? "That photo is too large. Try a smaller one."
          : r.message,
      );
    }
    setUser(r.body.data);
    onClose();
  };

  const preview = { ...person, photo: photo?.url ?? person.photo };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      label="Edit profile"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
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
          disabled={busy}
          className="text-sm font-semibold text-primary disabled:opacity-50 sm:hidden"
        >
          {busy ? "Saving…" : "Save"}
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
              {photo && (
                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  className="text-muted hover:text-foreground"
                >
                  Undo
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
                setPhoto({ file: f, url: URL.createObjectURL(f) });
              e.target.value = "";
            }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="First name"
            required
            value={v.first_name}
            onChange={(e) => put({ first_name: e.target.value })}
            error={errors.first_name}
            maxLength={100}
            autoComplete="given-name"
          />
          <Input
            label="Last name"
            required
            value={v.last_name}
            onChange={(e) => put({ last_name: e.target.value })}
            error={errors.last_name}
            maxLength={100}
            autoComplete="family-name"
          />
        </div>
        <Input
          label="Username"
          value={person.handle}
          prefix="@"
          readOnly
          hint="Your username can't be changed."
          tabIndex={-1}
          className="[&_input]:cursor-default [&_input]:text-muted [&_input]:focus:border-(--field-line)"
        />
        <Area
          label="Bio"
          rows={3}
          placeholder="What you track and why."
          value={v.about_me}
          onChange={(e) => put({ about_me: e.target.value })}
          error={errors.about_me}
          maxLength={2000}
          counter
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="State"
            options={states.map((x) => x.label)}
            placeholder="Choose a state"
            value={nameOf(states, v.state)}
            onChange={(x) => put({ state: idOf(states, x), lga: "" })}
            error={errors.state}
          />
          <Choice
            label="LGA"
            options={lgas.map((x) => x.label)}
            placeholder={v.state ? "Choose an LGA" : "Choose the state first"}
            value={nameOf(lgas, v.lga)}
            onChange={(x) => put({ lga: idOf(lgas, x) })}
            error={errors.lga}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {SOCIALS.map(([key, name]) => (
            <Input
              key={key}
              label={name}
              type="url"
              inputMode="url"
              placeholder="https://"
              value={v[key]}
              onChange={(e) => put({ [key]: e.target.value })}
              error={errors[key]}
            />
          ))}
        </div>
        {problem && (
          <p role="alert" className="text-[0.8125rem] text-primary">
            {problem}
          </p>
        )}
      </div>

      {/* Computers: Cancel / Save at the bottom */}
      <footer className="hidden shrink-0 justify-end gap-2 border-t border-(--line) px-6 py-3 sm:flex">
        <Button variant="ghost" size="md" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="md" className="px-5" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
      </footer>
    </Sheet>
  );
}
