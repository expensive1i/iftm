import type { Post } from "@/lib/api";
import { cleanText, ownPhoto } from "@/lib/campaigns/live";
import type { Person } from "@/lib/dashboard/sample";
import { toPersonLite } from "@/lib/people/live";
import { titleCase } from "@/lib/utils";

/** A post from the API, as the app shows it. */
export type LivePost = {
  id: number;
  /** Its address: /posts/<publicId>. */
  publicId: string;
  author: Person;
  time: string;
  place: string;
  text: string;
  /** Exactly what was written, for editing. */
  raw: string;
  photos: string[];
  /** The API's names for its photos, to keep them when editing. */
  photoPaths: string[];
  groupId?: number;
  likes: number;
  comments: number;
  shares: number;
  liked: boolean;
  saved: boolean;
  mine: boolean;
  /** Changes when anything shown about it does. */
  version: string;
};

export const postText = (raw: string) =>
  cleanText(raw)
    .replace(/[ \t]*\r?\n[ \t]*/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export const toPost = (p: Post): LivePost => ({
  id: p.id,
  publicId: p.public_id,
  author: toPersonLite(p.author),
  time: p.human_created_at ?? "",
  place: titleCase(p.lga?.state_name ?? "") || (p.country?.name ?? ""),
  text: postText(p.content),
  raw: p.content,
  photos: p.images.flatMap((x) => ownPhoto(x) ?? []),
  photoPaths: p.image_paths,
  groupId: p.group_id ?? undefined,
  likes: p.likes_count,
  comments: p.comments_count,
  shares: p.shares_count,
  liked: p.is_liked,
  saved: p.is_bookmarked,
  mine: p.is_owner,
  version: [
    p.id,
    p.updated_at,
    p.likes_count,
    p.comments_count,
    p.is_liked,
    p.is_bookmarked,
  ].join(),
});
