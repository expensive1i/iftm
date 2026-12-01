"use client";

import { useSyncExternalStore } from "react";

/*
 * Whether the dashboard sidebar is collapsed to its icon rail. Remembered
 * in this browser, so it stays the way you left it between visits.
 */
const KEY = "ftm.sidebar.collapsed";
const subs = new Set<() => void>();

function read() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

let collapsed: boolean | null = null;

export function setSidebarCollapsed(next: boolean) {
  collapsed = next;
  try {
    localStorage.setItem(KEY, next ? "1" : "0");
  } catch {
    /* storage blocked: still works for this visit */
  }
  subs.forEach((f) => f());
}

export function useSidebarCollapsed() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => (collapsed ??= read()),
    () => false,
  );
}
