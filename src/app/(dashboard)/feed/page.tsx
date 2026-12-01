import type { Metadata } from "next";

import { Feed } from "@/components/dashboard/feed";
import { RightRail } from "@/components/dashboard/right-rail";

export const metadata: Metadata = { title: "Feed" };

/* Desktop layout for now: the feed, and the right rail beside it. */
export default function FeedPage() {
  return (
    <div className="mx-auto grid max-w-[var(--page-max,72rem)] grid-cols-[minmax(0,1fr)_20rem] gap-6 px-8 pt-2 pb-10 transition-[max-width] duration-300">
      <Feed />
      <aside>
        <div className="sticky top-22">
          <RightRail />
        </div>
      </aside>
    </div>
  );
}
