"use client";

import { useSyncExternalStore } from "react";

import {
  call,
  getMe,
  logout,
  refreshToken,
  type Me,
  type Session,
} from "@/lib/api";
import { client } from "@/lib/api/generated/client.gen";
import { showAccount } from "@/lib/dashboard/me-store";

/*
 * Who is signed in.
 *
 * The API gives two keys. The short one (15 minutes) goes with each request
 * and is kept in memory only, so nothing on the page can read it from
 * storage. The long one is a cookie this code can't see; it swaps for a new
 * short key when the page loads or the short one runs out.
 *
 * Each long key works once, and using one twice signs the person out
 * everywhere. So only one swap runs at a time, across every open tab.
 */
export type SessionState =
  | { status: "loading" }
  | { status: "out" }
  /** The API couldn't be reached, so we don't know yet. */
  | { status: "error" }
  /** `user` is null only when SKIP_LOGIN is on. */
  | { status: "in"; user: Me | null };

/** Developing only: open every page with the sample person, no login. */
const SKIP_LOGIN =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_SKIP_LOGIN === "1";

const LOADING: SessionState = { status: "loading" };
/** Remembers (as the person's id) that this browser has signed in. */
const HINT = "ftm.session";

let state: SessionState = LOADING;
let token: string | null = null;
let swapping: Promise<SessionState["status"]> | null = null;
const subs = new Set<() => void>();

function set(next: SessionState) {
  state = next;
  subs.forEach((f) => f());
}

function hint(value?: string | null) {
  try {
    if (value === undefined) return localStorage.getItem(HINT);
    if (value === null) localStorage.removeItem(HINT);
    else localStorage.setItem(HINT, value);
  } catch {
    // Storage is blocked: the person signs in again after a reload.
  }
  return null;
}

/** Call with what the API returns on a finished sign-in. */
export function startSession(s: Session) {
  token = s.access_token;
  hint(String(s.user.id));
  setUser(s.user);
}

/** Keep a new access key, e.g. after a password change. */
export function setAccessToken(t: string) {
  token = t;
}

/** Show changed account details everywhere. */
export function setUser(user: Me) {
  showAccount(user);
  set({ status: "in", user });
}

/** Read your account again, after something changed its counts. */
export async function refreshUser() {
  const r = await call(getMe());
  if (r.ok && state.status === "in" && state.user?.id === r.body.data.id)
    setUser(r.body.data);
}

function endSession() {
  token = null;
  hint(null);
  set({ status: "out" });
}

/** Swap the cookie for a new short key. */
function swap() {
  swapping ??= (async () => {
    const run = async () => {
      // Signed out in another tab while this one waited its turn.
      if (!hint()) return endSession();
      const r = await call(refreshToken({ body: {} }));
      if (r.ok) startSession(r.body.data);
      else if ([401, 403, 422].includes(r.status)) endSession();
      else if (state.status !== "in") set({ status: "error" });
    };
    await (navigator.locks
      ? navigator.locks.request("ftm-session", run)
      : run());
    return state.status;
  })().finally(() => {
    swapping = null;
  });
  return swapping;
}

/** On page load: pick up the session this browser already has. */
export async function restoreSession() {
  if (state.status === "in") return;
  if (SKIP_LOGIN) return set({ status: "in", user: null });
  if (!hint()) return set({ status: "out" });
  if (state.status === "error") set(LOADING);
  await swap();
}

export async function signOut() {
  if (token) await call(logout({ body: {} }));
  endSession();
}

// Every request that needs it carries the short key. When the API says it
// has run out, get a new one and send the same request once more.
client.setConfig({
  auth: () => token ?? undefined,
  fetch: async (input, init) => {
    const request = new Request(input, init);
    const sent = request.headers.get("Authorization");
    const again = sent ? request.clone() : null;
    const response = await fetch(request);
    if (response.status !== 401 || !again) return response;
    // Another request may have renewed it already.
    if (sent === `Bearer ${token}`) await swap();
    if (!token || sent === `Bearer ${token}`) return response;
    again.headers.set("Authorization", `Bearer ${token}`);
    return fetch(again);
  },
});

// Signing in or out in one tab does the same in the others.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== HINT || SKIP_LOGIN) return;
    const mine =
      state.status === "in" && state.user ? String(state.user.id) : null;
    if (!e.newValue) {
      token = null;
      set({ status: "out" });
    } else if (e.newValue !== mine) {
      token = null;
      set(LOADING);
      void swap();
    }
  });
}

export function useSession() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => state,
    () => LOADING,
  );
}
