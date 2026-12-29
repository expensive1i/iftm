"use client";

import { useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminPage,
  Card,
  PersonCell,
  Stat,
  StatStrip,
  When,
} from "@/components/admin/ui";
import { AccountTag, useUserPanel } from "@/components/admin/user-panel";
import { Input } from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { Sheet } from "@/components/dashboard/kit/sheet";
import {
  CheckIcon,
  EditIcon,
  EyeIcon,
  PlusIcon,
  type IconComponent,
} from "@/components/icons";
import { figure, usePeopleStats } from "@/hooks/use-dashboard";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import { ADMIN_ROLES, type AdminRole } from "@/lib/admin/me";
import {
  ROLE_ABOUT,
  roleName,
  toTeamUser,
  type TeamUser,
} from "@/lib/admin/people";
import { adminListUsers, call, type AdminListUsersData } from "@/lib/api";

/*
 * Admin team: who can get into this admin and what they may do. Add
 * someone who already has an account, change a role, or take someone off.
 * Under the list, what each role can see or change.
 */
type Query = NonNullable<AdminListUsersData["query"]>;

const load = async (query: Query) =>
  mapPage(
    await call(adminListUsers({ query }), "We couldn’t load the team."),
    toTeamUser,
  );

const columns: Column<TeamUser>[] = [
  {
    key: "person",
    header: "Person",
    csv: (u) => u.person.name,
    cell: (u) => <PersonCell person={u.person} sub={u.email} />,
  },
  {
    key: "email",
    header: "Email",
    extra: true,
    csv: (u) => u.email,
    cell: (u) => u.email,
  },
  {
    key: "role",
    header: "Role",
    csv: (u) => (u.teamRole ? roleName(u.teamRole) : ""),
    cell: (u) => (
      <span className="whitespace-nowrap">
        {u.teamRole ? roleName(u.teamRole) : "—"}
      </span>
    ),
  },
  {
    key: "where",
    header: "Looks after",
    csv: (u) => u.looksAfter || "Every country",
    cell: (u) => (
      <span className="whitespace-nowrap text-foreground/70">
        {u.looksAfter || "Every country"}
      </span>
    ),
  },
  {
    key: "joined",
    header: "Joined",
    wide: true,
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

export function TeamPage() {
  const stats = usePeopleStats();
  const table = useLiveTable(load, ({ tab }) => ({ role: tab as AdminRole }), {
    tab: "Super Admin",
  });
  const people = useUserPanel(() => {
    table.reload();
    stats.again();
  });
  const [adding, setAdding] = useState(false);

  return (
    <AdminPage
      title="Admin team"
      description="Who can get into this admin, and what they can do."
      action={
        <Button onClick={() => setAdding(true)} block className="sm:w-auto">
          <PlusIcon className="size-4" />
          Add someone
        </Button>
      }
    >
      <StatStrip>
        <Stat
          label="Super admins"
          art="badge"
          value={figure(stats.item?.total_super_admins)}
          note="Can do everything"
        />
        <Stat
          label="Country admins"
          art="people"
          value={figure(stats.item?.total_country_admins)}
          note="Look after one country"
        />
      </StatStrip>

      <DataTable
        live={table}
        columns={columns}
        rowId={(u) => u.id}
        fileName="admin-team"
        searchPlaceholder="Search the team by name or email"
        tabs={ADMIN_ROLES.map((r) => ({ key: r, label: `${roleName(r)}s` }))}
        onOpen={people.openRole}
        rowMenu={(u) => [
          {
            label: "Change role",
            icon: EditIcon,
            onSelect: () => people.openRole(u),
          },
          ...people.menu(u).slice(1),
        ]}
        empty={`No ${table.tab.toLowerCase()}s yet`}
      />
      <RoleTable />

      <AddSomeone
        open={adding}
        onClose={() => setAdding(false)}
        onFound={(u) => {
          setAdding(false);
          people.openRole(u);
        }}
      />
      {people.panel}
    </AdminPage>
  );
}

/** Find the account by its email, then pick a role in the side panel. */
function AddSomeone({
  open,
  onClose,
  onFound,
}: {
  open: boolean;
  onClose: () => void;
  onFound: (u: TeamUser) => void;
}) {
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      label="Add someone to the team"
      className="sm:w-[30rem]"
      onSubmit={async (e) => {
        e.preventDefault();
        const wanted = email.trim().toLowerCase();
        if (busy || !wanted) return;
        setBusy(true);
        const r = await load({ s: wanted, per_page: 25 });
        setBusy(false);
        if (!r.ok) return setProblem(r.message);
        const found = r.body.data.find((u) => u.email.toLowerCase() === wanted);
        if (!found)
          return setProblem(
            "Nobody has an account with that email. Ask them to sign up first.",
          );
        setEmail("");
        setProblem("");
        onFound(found);
      }}
    >
      <div className="border-b border-(--line) px-5 py-4">
        <h2 className="text-base font-semibold text-foreground">
          Add someone to the team
        </h2>
        <p className="mt-0.5 text-xs text-muted">
          They need an account already. You pick their role next.
        </p>
      </div>
      <div className="px-5 py-4">
        <Input
          label="Their email"
          type="email"
          value={email}
          error={problem}
          onChange={(e) => {
            setEmail(e.target.value);
            setProblem("");
          }}
        />
      </div>
      <div className="flex justify-end gap-2 border-t border-(--line) px-5 py-3">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy || !email.trim()}>
          {busy ? "Looking…" : "Find them"}
        </Button>
      </div>
    </Sheet>
  );
}

/* ---------- What each role can do (the API's own rules) ---------- */

const AREAS = [
  "Smart reports",
  "Posts and campaigns",
  "Users",
  "Activity",
  "Announcements",
  "Team",
];
type Access = "edit" | "see" | "";
const ACCESS: Record<AdminRole, Access[]> = {
  "Super Admin": ["edit", "edit", "edit", "see", "edit", "edit"],
  "Country Admin": ["edit", "edit", "edit", "see", "", ""],
  Moderator: ["edit", "", "", "", "", ""],
};
const LOOK: Record<
  Exclude<Access, "">,
  { icon: IconComponent; tone: string; label: string }
> = {
  edit: {
    icon: CheckIcon,
    tone: "bg-(--tag-green) text-(--tag-green-ink)",
    label: "Can change",
  },
  see: {
    icon: EyeIcon,
    tone: "bg-(--tag-blue) text-(--tag-blue-ink)",
    label: "Can look",
  },
};

function RoleTable() {
  return (
    <Card title="What each role can do">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[0.8125rem]">
          <thead>
            <tr className="border-b border-(--line) text-[0.6875rem] tracking-wide text-muted uppercase">
              <th className="py-3 pr-4">Role</th>
              {AREAS.map((a) => (
                <th key={a} className="px-3 py-3 text-center whitespace-nowrap">
                  {a}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ADMIN_ROLES.map((r) => (
              <tr key={r} className="border-b border-(--line) last:border-0">
                <td className="py-3.5 pr-4">
                  <span className="block font-semibold whitespace-nowrap text-foreground">
                    {roleName(r)}
                  </span>
                  <span className="text-[0.6875rem] text-muted">
                    {ROLE_ABOUT[r]}
                  </span>
                </td>
                {ACCESS[r].map((v, i) => {
                  const look = v && LOOK[v];
                  return (
                    <td key={AREAS[i]} className="px-3 py-3.5 text-center">
                      {look ? (
                        <span
                          role="img"
                          aria-label={look.label}
                          title={look.label}
                          className={`inline-grid size-7 place-items-center rounded-full ${look.tone}`}
                        >
                          <look.icon className="size-3.5" />
                        </span>
                      ) : (
                        <span title="No access" className="text-foreground/25">
                          —
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
