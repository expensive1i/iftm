"use client";

import { useSyncExternalStore } from "react";

/*
 * The feed's current tab (For you, Following, Campaigns, Near me), shared
 * so the tabs can sit in the top bar while the feed below reads them.
 */
export const FEED_TABS = [
  "For you",
  "Following",
  "Campaigns",
  "Near me",
] as const;
export type FeedTab = (typeof FEED_TABS)[number];

let tab: FeedTab = "For you";
const subs = new Set<() => void>();

export function setFeedTab(next: FeedTab) {
  tab = next;
  subs.forEach((f) => f());
}

export function useFeedTab() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => tab,
    (): FeedTab => "For you",
  );
}
