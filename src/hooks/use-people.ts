"use client";

import { mapPage, usePages } from "@/hooks/use-pages";
import {
  call,
  listGroupMembers,
  listOrganizationFollowers,
  listUserFollowers,
  listUserFollowings,
  searchUsers,
} from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { toPerson, toPersonLite } from "@/lib/people/live";

/** Which people: found by name, around someone, or in a group. */
export type PeopleQuery = { page?: number; per_page?: number } & (
  | { by: "name"; s: string }
  | { by: "followers" | "following" | "members" | "org-followers"; id: number }
);

const SORRY = "We couldn’t load this list.";

const load = async ({ page, per_page, ...q }: PeopleQuery) => {
  const query = { page, per_page };
  switch (q.by) {
    case "name":
      return mapPage(
        await call(searchUsers({ query: { ...query, s: q.s } }), SORRY),
        toPerson,
      );
    case "members":
      return mapPage(
        await call(listGroupMembers({ path: { id: q.id }, query }), SORRY),
        toPerson,
      );
    case "org-followers":
      // These come as short records: name and photo only.
      return mapPage(
        await call(
          listOrganizationFollowers({ path: { id: q.id }, query }),
          SORRY,
        ),
        (u) => ({ ...toPersonLite(u), id: u.id, followed: false }),
      );
    default: {
      const at = { path: { user: String(q.id) }, query };
      return mapPage(
        await call(
          q.by === "followers" ? listUserFollowers(at) : listUserFollowings(at),
          SORRY,
        ),
        toPerson,
      );
    }
  }
};

/** People from the API (see use-pages). */
export function usePeople(query: PeopleQuery | null) {
  const { status } = useSession();
  return usePages(load, status === "in" ? query : null);
}
