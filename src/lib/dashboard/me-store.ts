"use client";

import { useSyncExternalStore } from "react";

import { profile, type Person } from "@/lib/dashboard/sample";

/*
 * You (the signed-in person) as the app shows you everywhere: name, role,
 * place, photo and bio. Edit profile changes it here, and every place that
 * shows you (top bar, sidebar, composer, comments, profile) updates at
 * once. Kept for this visit only until it's wired to the platform's API.
 */
export type Me = { person: Person; bio: string; website: string };

let state: Me = { person: profile.person, bio: profile.bio, website: "" };
const subs = new Set<() => void>();

export function updateMe(
  patch: Partial<Omit<Me, "person">> & {
    person?: Partial<Person>;
  },
) {
  state = {
    ...state,
    ...patch,
    person: { ...state.person, ...patch.person },
  };
  subs.forEach((f) => f());
}

const initial = state;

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
