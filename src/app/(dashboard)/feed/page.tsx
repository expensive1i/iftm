import type { Metadata } from "next";

import { Feed } from "@/components/dashboard/feed";

export const metadata: Metadata = { title: "Feed" };

export default function FeedPage() {
  return <Feed />;
}
