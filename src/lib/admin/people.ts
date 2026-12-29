import { ADMIN_ROLES, type AdminRole } from "@/lib/admin/me";
import { countries } from "@/lib/analytics/countries";
import type { AdminSetUserRolesData, AdminUser } from "@/lib/api";
import { toPerson } from "@/lib/people/live";

type Role = NonNullable<AdminSetUserRolesData["body"]>["roles"][number];

/** An account as the team sees it. */
export type TeamUser = ReturnType<typeof toTeamUser>;

export const countryName = (id: number | null | undefined) =>
  countries.find((c) => c.id === id)?.name ?? "";

export function toTeamUser(u: AdminUser) {
  const teamRole = ADMIN_ROLES.find((r) => u.roles.includes(r));
  return {
    id: String(u.id),
    apiId: u.id,
    person: toPerson(u),
    username: u.username ?? "",
    email: u.email ?? "",
    phone: u.phone ?? "",
    country: countryName(u.country_id),
    joined: u.created_at,
    /** Off means they can't sign in. */
    active: u.is_active ?? true,
    confirmed: u.has_activated_account,
    followers: u.followers_count ?? 0,
    roles: u.roles as Role[],
    /** Their highest role on the team, if they're on it. */
    teamRole: teamRole as AdminRole | undefined,
    /** The country a country admin looks after. */
    looksAfter:
      teamRole === "Country Admin" ? countryName(u.admin_country_id) : "",
  };
}

/** "Super admin", from the API's "Super Admin". */
export const roleName = (role: AdminRole) =>
  role[0] + role.slice(1).toLowerCase();

export const ROLE_ABOUT: Record<AdminRole, string> = {
  "Super Admin": "Can do everything, in every country.",
  "Country Admin": "Looks after people and content in one country.",
  Moderator: "Checks Smart reports.",
};

/** Their roles with the team one swapped; everyone keeps at least one. */
export const rolesWith = (user: TeamUser, team?: AdminRole): Role[] => {
  const rest = user.roles.filter((r) => !ADMIN_ROLES.includes(r as AdminRole));
  const next = team ? [...rest, team] : rest;
  return next.length ? next : ["Individual"];
};
