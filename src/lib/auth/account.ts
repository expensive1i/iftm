import type { Me } from "@/lib/api";
import type { Person } from "@/lib/dashboard/sample";
import { toPerson as describe } from "@/lib/people/live";

/** Who may open the admin. The API checks this again on every request. */
const STAFF = ["Super Admin", "Country Admin", "Moderator"];

export const isStaff = (user: Me) => user.roles.some((r) => STAFF.includes(r));

/** What to call them under their name. */
function roleOf(user: Me) {
  const staff = STAFF.find((r) => user.roles.includes(r));
  if (staff) return staff[0] + staff.slice(1).toLowerCase();
  return user.is_organization ? "Organisation" : "Citizen tracker";
}

/** An account from the API as the app shows people. */
export function toPerson(user: Me): Person {
  return { ...describe(user), role: roleOf(user) };
}

/**
 * Where to go after signing in: the page they were sent here from
 * (?next=…), else the admin for staff and the feed for everyone else. Only
 * this site's own pages count, never a link to somewhere else.
 */
export function afterSignIn(user: Me | null) {
  const next = new URLSearchParams(window.location.search).get("next");
  if (next) {
    const url = new URL(next, window.location.origin);
    if (next.startsWith("/") && url.origin === window.location.origin)
      return url.pathname + url.search;
  }
  return user && isStaff(user) ? "/admin" : "/feed";
}
