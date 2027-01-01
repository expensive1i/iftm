import { countries } from "@/lib/analytics/countries";
import type { Organization } from "@/lib/api";
import { ownPhoto } from "@/lib/campaigns/live";
import type { Person } from "@/lib/dashboard/sample";
import { toPersonLite } from "@/lib/people/live";

/** An organization from the API, as the app shows it. */
export type LiveOrg = {
  id: number;
  slug: string;
  name: string;
  /** "NGO", "Civil society"…; empty when it has none. */
  type: string;
  typeId: number;
  about: string;
  logo?: string;
  cover?: string;
  place: string;
  address: string;
  email: string;
  phone: string;
  video: string;
  followers: number;
  posts: number;
  campaigns: number;
  followed: boolean;
  /** The account that runs it: its posts and campaigns are the org's. */
  owner?: Person & { id: number };
  /** It's yours, so you can change it. */
  mine: boolean;
};

export const toOrg = (o: Organization): LiveOrg => ({
  id: o.id,
  slug: o.slug,
  name: o.name,
  type: o.type?.name ?? "",
  typeId: o.organization_type_id,
  about: o.about ?? "",
  logo: ownPhoto(o.logo),
  cover: ownPhoto(o.cover_image),
  place: countries.find((c) => c.id === o.country_id)?.name ?? "",
  address: o.address ?? "",
  email: o.email ?? "",
  phone: o.phone ?? "",
  video: o.video_url ?? "",
  followers: o.followers_count,
  posts: o.posts_count,
  campaigns: o.campaigns_count,
  followed: o.is_followed,
  owner: o.owner ? { ...toPersonLite(o.owner), id: o.owner.id } : undefined,
  mine: o.is_owner,
});

export const followersOf = (n: number) =>
  `${n.toLocaleString("en-NG")} ${n === 1 ? "follower" : "followers"}`;
