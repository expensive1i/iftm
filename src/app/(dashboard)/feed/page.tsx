import type { Metadata } from "next";

import { Feed } from "@/components/dashboard/feed";
import { RightRail } from "@/components/dashboard/right-rail";

export const metadata: Metadata = { title: "Feed" };

/* Desktop layout for now: the feed, and the right rail beside it. */
export default function FeedPage() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_20rem] gap-3 px-3 pt-3 pb-6">
      <Feed />
      <aside>
        <div className="sticky top-19">
          <RightRail />
        </div>
      </aside>
    </div>
  );
}
