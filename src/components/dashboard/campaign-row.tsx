import Link from "next/link";

import { CampaignThumb } from "@/components/dashboard/campaign-card";
import type { Campaign } from "@/lib/dashboard/campaigns";

/** Campaigns as a short list for a side card: photo, title, one line. */
export function CampaignRows({
  campaigns,
  note,
}: {
  campaigns: Campaign[];
  /** The line under the title, e.g. its place or its supporters. */
  note: (c: Campaign) => string;
}) {
  return (
    <ul className="mt-3 divide-y divide-(--line)">
      {campaigns.map((c) => (
        <li key={c.id}>
          <Link
            href={`/campaigns/${c.id}`}
            className="flex items-center gap-3 py-3"
          >
            <CampaignThumb campaign={c} className="size-11" />
            <span className="min-w-0">
              <span className="line-clamp-2 text-[0.8125rem] font-medium [overflow-wrap:anywhere] text-foreground">
                {c.title}
              </span>
              <span className="text-xs text-muted">{note(c)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
