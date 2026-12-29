"use client";

import { useEffect, useSyncExternalStore } from "react";

import { useSession } from "@/lib/auth/session";

/**
 * Something about the signed-in person that several parts of the app show
 * (their groups, who they follow): read once, shared, and forgotten when
 * they sign out. `use()` is null until it has been read.
 */
export function perPerson<T>(load: () => Promise<T | null>) {
  let value: T | null = null;
  let owner: number | null = null;
  const subs = new Set<() => void>();
  const set = (next: T | null) => {
    value = next;
    subs.forEach((f) => f());
  };
  const refresh = async () => {
    const who = owner;
    const next = await load();
    if (who !== owner) return;
    if (next) set(next);
    // It didn't load: the next page that needs it tries again.
    else if (!value) owner = null;
  };
  const subscribe = (f: () => void) => {
    subs.add(f);
    return () => void subs.delete(f);
  };

  return {
    refresh,
    change: (f: (now: T) => T) => {
      if (value) set(f(value));
    },
    use() {
      const s = useSession();
      const id = s.status === "in" ? (s.user?.id ?? null) : null;
      useEffect(() => {
        if (id === owner) return;
        owner = id;
        set(null);
        if (id !== null) void refresh();
      }, [id]);
      return useSyncExternalStore(
        subscribe,
        () => value,
        () => null,
      );
    },
  };
}
