import {
  adminDeleteCampaign,
  adminDeleteComment,
  adminDeletePost,
  adminSetCampaignStatus,
  adminSetCommentStatus,
  adminSetPostStatus,
  type Campaign,
  type Comment,
  type Post,
} from "@/lib/api";
import { toCampaign } from "@/lib/campaigns/live";
import type { Person } from "@/lib/dashboard/sample";
import { toPersonLite } from "@/lib/people/live";
import { postText, toPost, type LivePost } from "@/lib/posts/live";

/*
 * What people put on the app and the team may hide or delete: posts,
 * comments and campaigns. The API calls hidden ones "flagged" (status 2):
 * three people reported it, or someone on the team hid it.
 */
export type Kind = "post" | "comment" | "campaign";
export const HIDDEN = 2;
export const SHOWING = 1;

/** One thing, in the shape every list and action can use. */
export type Content = {
  /** Unique across kinds: "post-35". */
  id: string;
  kind: Kind;
  apiId: number;
  text: string;
  author: Person;
  postedAt: string | null;
  photo?: string;
  /** Where to see it on the app. */
  href: string;
  hidden: boolean;
};

export type TeamPost = Content & { post: LivePost; place: string };
export const postRow = (p: Post): TeamPost => {
  const post = toPost(p);
  return {
    id: `post-${p.id}`,
    kind: "post",
    apiId: p.id,
    text: post.text,
    author: post.author,
    postedAt: p.created_at,
    photo: post.photos[0],
    href: `/posts/${p.public_id}`,
    hidden: p.status === HIDDEN,
    post,
    place: post.place,
  };
};

export type TeamComment = Content & { on: "post" | "campaign" };
export const commentRow = (c: Comment): TeamComment => {
  const on = /campaign/i.test(c.type) ? "campaign" : "post";
  return {
    id: `comment-${c.id}`,
    kind: "comment",
    apiId: c.id,
    text: postText(c.comment),
    author: toPersonLite(c.author),
    postedAt: c.created_at,
    href: `/${on}s/${c.entity_id}`,
    hidden: c.status === HIDDEN,
    on,
  };
};

export type TeamCampaign = Content & {
  campaign: ReturnType<typeof toCampaign>;
};
export const campaignRow = (c: Campaign): TeamCampaign => {
  const campaign = toCampaign(c);
  return {
    id: `campaign-${c.id}`,
    kind: "campaign",
    apiId: c.id,
    text: campaign.title,
    author: campaign.author,
    postedAt: c.created_at,
    photo: campaign.cover,
    href: `/campaigns/${c.public_id}`,
    hidden: c.status === HIDDEN,
    campaign,
  };
};

/** Hide it (2), or put it back (1; for a campaign that's "Ongoing"). */
export const setStatus = (
  kind: Kind,
  id: number,
  status: typeof SHOWING | typeof HIDDEN,
) => {
  const to = { path: { id }, body: { status } };
  return kind === "post"
    ? adminSetPostStatus(to)
    : kind === "comment"
      ? adminSetCommentStatus(to)
      : adminSetCampaignStatus(to);
};

export const deleteContent = (kind: Kind, id: number) => {
  const at = { path: { id } };
  return kind === "post"
    ? adminDeletePost(at)
    : kind === "comment"
      ? adminDeleteComment(at)
      : adminDeleteCampaign(at);
};
