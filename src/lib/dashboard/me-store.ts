"use client";

import { useSyncExternalStore } from "react";

import type { Me as Account } from "@/lib/api/generated/types.gen";
import { toPerson } from "@/lib/auth/account";
import { profile, type Person } from "@/lib/dashboard/sample";
import {
  joinedOn,
  short,
  socialLinks,
  type SocialLink,
} from "@/lib/people/live";

/*
 * You (the signed-in person) as the app shows you everywhere: name, role,
 * place, photo, bio, links and counts. It's filled from your account (see
 * setUser in lib/auth/session), so saving a change there updates every
 * place that shows you at once.
 */
export type Me = {
  person: Person;
  bio: string;
  links: SocialLink[];
  stats: { label: string; value: string }[];
  joined: string;
};

let state: Me = {
  person: profile.person,
  bio: profile.bio,
  links: [],
  stats: profile.stats,
  joined: profile.joined,
};
const subs = new Set<() => void>();

const initial = state;

function set(next: Me) {
  state = next;
  subs.forEach((f) => f());
}

/** Show this account as you. */
export function showAccount(user: Account) {
  set({
    person: toPerson(user),
    bio: user.about_me ?? "",
    links: socialLinks(user),
    stats: [
      { label: "Posts", value: short(user.posts_count) },
      { label: "Followers", value: short(user.followers_count) },
      { label: "Following", value: short(user.followings_count) },
    ],
    joined: joinedOn(user.created_at),
  });
}

export function useMe() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => state,
    () => initial,
  );
}
