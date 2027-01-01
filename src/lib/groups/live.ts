import type { Group } from "@/lib/api";
import { ownPhoto } from "@/lib/campaigns/live";
import type { Person } from "@/lib/dashboard/sample";
import { toPersonLite } from "@/lib/people/live";
import { titleCase } from "@/lib/utils";

/** A group from the API, as the app shows it. */
export type LiveGroup = {
  id: number;
  name: string;
  about: string;
  private: boolean;
  /** Its logo, or its cover if it has none. */
  photo?: string;
  cover?: string;
  category: string;
  place: string;
  members: number;
  posts: number;
  admin: Person;
  /** You're in it / you run it / you started it / you've asked to join. */
  member: boolean;
  runs: boolean;
  owner: boolean;
  asked: boolean;
};

export function toGroup(g: Group): LiveGroup {
  const cover = ownPhoto(g.cover_image);
  return {
    id: g.id,
    name: g.name.trim(),
    about: g.about.trim(),
    private: g.privacy === "private",
    photo: ownPhoto(g.logo) ?? cover,
    cover,
    // "Not Specified" is the API's way of saying none.
    category:
      g.category && !/^not specified$/i.test(g.category.name.trim())
        ? g.category.name.trim()
        : "",
    place: [titleCase(g.lga?.state_name ?? ""), g.country?.name]
      .filter(Boolean)
      .join(", "),
    members: g.members_count,
    posts: g.posts_count,
    admin: toPersonLite(g.admin),
    member: g.is_member,
    runs: g.is_admin || g.is_owner,
    owner: g.is_owner,
    asked: g.has_pending_request,
  };
}

/** "1 member", "1,204 members". */
export const membersOf = (n: number) =>
  `${n.toLocaleString("en-NG")} ${n === 1 ? "member" : "members"}`;
