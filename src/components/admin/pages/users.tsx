"use client";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminPage,
  PersonCell,
  Stat,
  StatStrip,
  When,
} from "@/components/admin/ui";
import { AccountTag, useUserPanel } from "@/components/admin/user-panel";
import { CheckCircleIcon, LockIcon } from "@/components/icons";
import { figure, useDashboard } from "@/hooks/use-dashboard";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import { roleName, toTeamUser, type TeamUser } from "@/lib/admin/people";
import { adminListUsers, call, type AdminListUsersData } from "@/lib/api";

/*
 * Users: everyone with an account. Find anyone and open them to see who
 * they are, help them sign in, or turn their account off.
 */
type Query = NonNullable<AdminListUsersData["query"]>;

const load = async (query: Query) =>
  mapPage(
    await call(adminListUsers({ query }), "We couldn’t load the people."),
    toTeamUser,
  );

const KINDS: Record<string, Query["role"]> = {
  People: "Individual",
  Organisations: "Organization",
};

const columns: Column<TeamUser>[] = [
  {
    key: "person",
    header: "Person",
    csv: (u) => u.person.name,
    cell: (u) => (
      <PersonCell
        person={u.person}
        sub={u.teamRole ? roleName(u.teamRole) : u.person.role}
      />
    ),
  },
  {
    key: "email",
    header: "Email",
    wide: true,
    csv: (u) => u.email,
    cell: (u) => <span className="text-foreground/80">{u.email || "—"}</span>,
  },
  {
    key: "phone",
    header: "Phone",
    extra: true,
    csv: (u) => u.phone,
    cell: (u) => u.phone,
  },
  {
    key: "country",
    header: "Country",
    csv: (u) => u.country,
    cell: (u) => <span className="whitespace-nowrap">{u.country || "—"}</span>,
  },
  {
    key: "joined",
    header: "Joined",
    csv: (u) => u.joined ?? "",
    cell: (u) => <When iso={u.joined} />,
  },
  {
    key: "status",
    header: "Account",
    csv: (u) => (u.active ? "Active" : "Turned off"),
    cell: (u) => <AccountTag user={u} />,
  },
];

export function UsersPage() {
  const figures = useDashboard({ days: 30 });
  const stats = figures.item?.stats;
  const table = useLiveTable(
    load,
    ({ tab, picked }) => ({
      active: tab === "off" ? ("false" as const) : undefined,
      role: KINDS[picked.kind],
    }),
    { places: "world" },
  );
  const people = useUserPanel(table.reload);
  const picked = (ids: string[]) =>
    table.rows.filter((u) => ids.includes(u.id));

  return (
    <AdminPage
      title="Users"
      description="Everyone with an account. Open someone to see who they are or to help with their account."
    >
      <StatStrip>
        <Stat
          label="People"
          art="people"
          value={figure(stats?.users_count)}
          note="With an account"
        />
        <Stat
          label="New this month"
          art="trend"
          value={figure(stats?.new_users_count)}
          note="Joined in the last 30 days"
        />
      </StatStrip>

      <DataTable
        live={table}
        columns={columns}
        rowId={(u) => u.id}
        fileName="users"
        searchPlaceholder="Search by name or email"
        tabs={[
          { key: "", label: "Everyone" },
          { key: "off", label: "Turned off" },
        ]}
        filters={[{ key: "kind", label: "Kind", options: Object.keys(KINDS) }]}
        onOpen={people.open}
        rowMenu={people.menu}
        bulk={[
          {
            label: "Turn on",
            icon: CheckCircleIcon,
            run: (ids) => people.turn(picked(ids), true),
          },
          {
            label: "Turn off",
            icon: LockIcon,
            danger: true,
            run: (ids) => people.turn(picked(ids), false),
          },
        ]}
      />
      {people.panel}
    </AdminPage>
  );
}
