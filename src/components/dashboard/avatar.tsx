"use client";

import { createAvatar } from "@dicebear/core";
import * as notionists from "@dicebear/notionists";

import { useState } from "react";

import { VerifiedIcon } from "@/components/icons";
import type { Person } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

const SIZES = {
  xs: "size-5",
  sm: "size-7",
  md: "size-9",
  lg: "size-11",
  xl: "size-28",
};

/*
 * Avatars are drawn with DiceBear (the "Notionists" style), right here in
 * the app: no request to an outside service, and the same person always
 * gets the same face (seeded by their handle). Soft brand-friendly
 * backgrounds, picked by the seed. Drawn once per person, then reused.
 */
const BACKGROUNDS = [
  "fde2e4",
  "e0f2fe",
  "dcfce7",
  "fef3c7",
  "ede9fe",
  "f1f5f9",
];
const drawn = new Map<string, string>();

function avatarUri(seed: string) {
  let uri = drawn.get(seed);
  if (!uri) {
    uri = createAvatar(notionists, {
      seed,
      backgroundColor: BACKGROUNDS,
      backgroundType: ["solid"],
    }).toDataUri();
    drawn.set(seed, uri);
  }
  return uri;
}

/**
 * A person's avatar (a DiceBear face, round). `ring` adds the red ring
 * used for people with new reports (like a story ring).
 */
export function Avatar({
  person,
  size = "md",
  ring,
  className,
}: {
  person: Person;
  size?: keyof typeof SIZES;
  ring?: boolean;
  className?: string;
}) {
  // A photo that won't load gives way to the drawn face.
  const [failed, setFailed] = useState<string>();
  const photo = person.photo === failed ? undefined : person.photo;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a small inline SVG data URI; nothing for next/image to optimise
    <img
      src={photo ?? avatarUri(person.handle)}
      // It may already have failed before React took over the page.
      ref={(el) => {
        if (photo && el?.complete && !el.naturalWidth) setFailed(photo);
      }}
      onError={() => setFailed(photo)}
      alt=""
      aria-hidden
      draggable={false}
      className={cn(
        "shrink-0 rounded-full bg-(--subtle) object-cover",
        ring && "ring-2 ring-primary ring-offset-2 ring-offset-(--card)",
        SIZES[size],
        className,
      )}
    />
  );
}

/** Name with a red badge for verified trackers. */
export function Name({
  person,
  className,
}: {
  person: Person;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {person.name}
      {person.verified && (
        <VerifiedIcon
          role="img"
          aria-label="Verified"
          aria-hidden={false}
          className="size-4 shrink-0 text-[#1D9BF0]"
        />
      )}
    </span>
  );
}
