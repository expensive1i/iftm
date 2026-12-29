"use client";

import Link from "next/link";

import { CommentBox } from "@/components/dashboard/comment-box";
import { CommentList } from "@/components/dashboard/comments";
import { Panel } from "@/components/dashboard/ui";
import { useComments } from "@/hooks/use-comments";
import { useSession } from "@/lib/auth/session";
import type { LiveCampaign } from "@/lib/campaigns/live";

/**
 * A campaign's comments, newest first, a page at a time, with a box to add
 * one (or a link to log in).
 */
export function CampaignComments({
  campaign: c,
  count,
  onAdded,
}: {
  campaign: LiveCampaign;
  count: number;
  onAdded: () => void;
}) {
  const { status } = useSession();
  const comments = useComments({ type: "campaign", id: c.apiId }, onAdded);

  return (
    <Panel>
      <h2 className="text-[0.9375rem] font-semibold text-foreground">
        Comments <span className="font-normal text-muted">{count}</span>
      </h2>
      {status === "in" && (
        <CommentBox onSend={comments.send} className="mt-4" />
      )}
      {status === "out" && <LogInToComment next={`/campaigns/${c.id}`} />}
      <CommentList comments={comments} divided className="mt-5" />
    </Panel>
  );
}

/** For visitors, where the comment box would be. */
export function LogInToComment({ next }: { next: string }) {
  return (
    <p className="mt-4 text-sm text-muted">
      <Link
        href={`/login?next=${next}`}
        className="font-semibold text-(--link) hover:underline"
      >
        Log in
      </Link>{" "}
      to add a comment.
    </p>
  );
}
