"use client";

import { useMemo } from "react";

import { adminMe } from "@/lib/admin/data";
import { toPerson } from "@/lib/auth/account";
import { useSession } from "@/lib/auth/session";

/** You, in the admin (the sample admin when SKIP_LOGIN is on). */
export function useAdminMe() {
  const session = useSession();
  const user = session.status === "in" ? session.user : null;
  return useMemo(() => (user ? toPerson(user) : adminMe), [user]);
}

/** The team's roles, from the one that can do most to the one that can do least. */
export const ADMIN_ROLES = [
  "Super Admin",
  "Country Admin",
  "Moderator",
] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

/**
 * Your role, and, for a country admin, the only country they see. This
 * decides what to show; the API checks every request itself.
 */
export function useAdminRole() {
  const session = useSession();
  const user = session.status === "in" ? session.user : null;
  const role: AdminRole = user
    ? (ADMIN_ROLES.find((r) => user.roles.includes(r)) ?? "Moderator")
    : "Super Admin";
  return {
    role,
    country:
      role === "Country Admin"
        ? (user?.admin_country_id ?? user?.country_id)
        : undefined,
  };
}
