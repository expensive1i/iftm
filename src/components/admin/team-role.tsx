"use client";

import { useState } from "react";

import { Choice } from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { CheckIcon } from "@/components/icons";
import { ADMIN_ROLES, type AdminRole } from "@/lib/admin/me";
import {
  countryName,
  ROLE_ABOUT,
  roleName,
  rolesWith,
  type TeamUser,
} from "@/lib/admin/people";
import { countries } from "@/lib/analytics/countries";
import { adminSetUserRoles, call, type Result } from "@/lib/api";
import { useSession } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

const OPTIONS: { role?: AdminRole; title: string; does: string }[] = [
  { title: "Not on the team", does: "Uses the app like everyone else." },
  ...[...ADMIN_ROLES]
    .reverse()
    .map((role) => ({ role, title: roleName(role), does: ROLE_ABOUT[role] })),
];

/**
 * Pick what someone may do in the admin, and, for a country admin, where.
 * Only super admins may change this, and never for themselves.
 */
export function TeamRole({
  user,
  onSave,
}: {
  user: TeamUser;
  /** Ask first, then run it. */
  onSave: (what: string, run: () => Promise<Result<unknown>>) => void;
}) {
  const session = useSession();
  const [role, setRole] = useState(user.teamRole);
  const [country, setCountry] = useState(user.looksAfter);
  const same =
    role === user.teamRole &&
    (role !== "Country Admin" || country === user.looksAfter);
  const countryId = countries.find((c) => c.name === country)?.id;

  if (session.status === "in" && session.user?.id === user.apiId)
    return (
      <p className="text-sm text-foreground/75">
        This is you. Another super admin has to change your role.
      </p>
    );

  return (
    <>
      <ul
        role="radiogroup"
        aria-label="Role"
        className="divide-y divide-(--line) rounded-[10px] border border-(--line)"
      >
        {OPTIONS.map((o) => {
          const on = role === o.role;
          return (
            <li key={o.title}>
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setRole(o.role)}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left"
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border",
                    on
                      ? "border-foreground bg-foreground text-(--card)"
                      : "border-(--field-line)",
                  )}
                >
                  {on && <CheckIcon className="size-3" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground">
                    {o.title}
                  </span>
                  <span className="block text-xs text-muted">{o.does}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {role === "Country Admin" && (
        <Choice
          className="mt-4"
          label="Country they look after"
          options={countries.map((c) => c.name)}
          value={country}
          onChange={setCountry}
        />
      )}
      <div className="mt-5 flex justify-end">
        <Button
          variant="dark"
          disabled={same || (role === "Country Admin" && !countryId)}
          onClick={() =>
            onSave(
              !role
                ? `Take ${user.person.name} off the team?`
                : role === "Country Admin"
                  ? `Make ${user.person.name} country admin for ${countryName(countryId)}?`
                  : `Make ${user.person.name} a ${roleName(role).toLowerCase()}?`,
              () =>
                call(
                  adminSetUserRoles({
                    path: { id: user.apiId },
                    body: {
                      roles: rolesWith(user, role),
                      ...(role === "Country Admin" && {
                        admin_country_id: countryId,
                      }),
                    },
                  }),
                ),
            )
          }
        >
          Save role
        </Button>
      </div>
    </>
  );
}
