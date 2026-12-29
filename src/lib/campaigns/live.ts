import type { Campaign as ApiCampaign } from "@/lib/api";
import type { Campaign, CampaignStatus } from "@/lib/dashboard/campaigns";
import { toPersonLite } from "@/lib/people/live";
import { titleCase } from "@/lib/utils";

/*
 * Campaigns from the API, in the shape the app's campaign parts already use.
 * The card and lists take any Campaign; the campaign page needs the extra
 * fields in LiveCampaign.
 */
export type LiveCampaign = Campaign & {
  /** The API's number for it, for likes, saves and comments. */
  apiId: number;
  authorId?: number;
  country: string;
  commentCount: number;
  views: number;
  /** Photos added besides the cover. */
  photos: string[];
  /** Other files: PDFs, spreadsheets. */
  files: { name: string; url: string }[];
  createdAt: string;
};

const STATUS: Record<number, CampaignStatus> = {
  1: "Ongoing",
  2: "Flagged",
  3: "Not started",
  4: "Stopped",
  5: "Completed",
};
export const statusId = (name: string) =>
  Number(Object.entries(STATUS).find(([, s]) => s === name)?.[0]) || undefined;

/** Where the platform keeps its photos. Also allowed in next.config.ts. */
const UPLOADS = "https://apiv1.ifollowthemoney.org/uploads/";

/**
 * A photo we can show. Left out: the platform's stand-in, and photos from
 * the old site, whose files are gone (/uploads/legacy/ is missing, and the
 * ones on Amazon are all the same small placeholder).
 */
export const ownPhoto = (url: string | null | undefined) =>
  url?.startsWith(UPLOADS) && !/\/uploads\/(defaults|legacy)\//.test(url)
    ? url
    : undefined;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  nbsp: " ",
  "#39": "'",
};

/**
 * The words without their markup. People paste in HTML and **stars**; React
 * shows what's left as text, so nothing in it can run.
 */
export const cleanText = (text: string) =>
  text
    .replace(/<br\s*\/?>|<\/(p|div|li|h\d)>/gi, "\n")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, e: string) => ENTITIES[e])
    .replace(/\*\*(.+?)\*\*/g, "$1");

/** The story as plain paragraphs. */
export const paragraphs = (text: string) =>
  cleanText(text)
    .split(/\s*\n\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

const PICTURE = /\.(jpe?g|png|webp|gif|avif)$/i;

export function toCampaign(c: ApiCampaign): LiveCampaign {
  const body = paragraphs(c.description);
  // Some older campaigns list the same photo twice.
  const photos = [
    ...new Set(
      c.attachments.flatMap((a) =>
        PICTURE.test(a.path) ? (ownPhoto(a.url) ?? []) : [],
      ),
    ),
  ];
  // Without a cover of its own, the first photo stands in.
  const cover = ownPhoto(c.cover_image) ?? photos.shift();
  return {
    id: c.public_id,
    apiId: c.id,
    title: c.title.trim(),
    excerpt: body.join(" ").slice(0, 200),
    body,
    author: toPersonLite(c.author),
    authorId: c.author?.id,
    time: c.human_created_at ?? "",
    createdAt: c.created_at ?? "",
    country: c.country?.name ?? "",
    state: titleCase(c.state?.state_name ?? ""),
    lga: titleCase(c.lga?.lga_name ?? ""),
    status: STATUS[c.status] ?? "Ongoing",
    category: c.category?.name ?? "",
    currency: c.currency ?? c.country?.currency ?? undefined,
    budget: c.has_budget ? (c.project_budget ?? undefined) : undefined,
    spent: c.has_budget ? (c.budget_spent ?? undefined) : undefined,
    cover,
    photos,
    files: c.attachments
      .filter((a) => a.url && !PICTURE.test(a.path))
      .map((a, i) => ({
        name: `Document ${i + 1} (${a.path.split(".").at(-1)?.toUpperCase()})`,
        url: a.url!,
      })),
    likes: c.likes_count,
    views: c.view_count,
    commentCount: c.comments_count,
    followers: 0,
    comments: [],
  };
}

/** "Igabi, Kaduna", leaving out what's missing. */
export const placeOf = (c: { lga: string; state: string; country?: string }) =>
  [c.lga, c.state, c.country].filter(Boolean).join(", ");
