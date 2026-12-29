"use client";

import { useState } from "react";

import { TeamRole } from "@/components/admin/team-role";
import {
  ActionRows,
  Details,
  Glance,
  PanelTabs,
  PersonCell,
  plural,
  useConfirm,
  When,
} from "@/components/admin/ui";
import type { MenuItem } from "@/components/dashboard/action-menu";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useToast } from "@/components/dashboard/toast";
import {
  CheckCircleIcon,
  LockIcon,
  ProfileIcon,
  SendIcon,
} from "@/components/icons";
import { useAct } from "@/hooks/use-act";
import { useAdminRole } from "@/lib/admin/me";
import { roleName, type TeamUser } from "@/lib/admin/people";
import { count } from "@/lib/analytics/format";
import {
  adminActivateUser,
  adminDeactivateUser,
  adminResetUserMfa,
  adminSendPasswordReset,
  call,
} from "@/lib/api";
import { useSession } from "@/lib/auth/session";

/**
 * One person's account in a side panel, and what the team can do about it:
 * help them sign in, turn the account off or on, and give them a role.
 * Used by Users and Admin team. Put `panel` at the end of the page.
 */
export function useUserPanel(reload: () => void) {
  const { role } = useAdminRole();
  const session = useSession();
  const me = session.status === "in" ? session.user?.id : undefined;
  const [open, setOpen] = useState<{ user: TeamUser; tab?: "role" } | null>(
    null,
  );
  const [toast, say] = useToast();
  const [confirm, ask] = useConfirm();
  const act = useAct(say, reload);

  const turn = (users: TeamUser[], on: boolean) => {
    // Never your own account, nor ones that are that way already.
    const them = users.filter((u) => u.apiId !== me && u.active !== on);
    if (!them.length)
      return say(on ? "Those are on already" : "There's nobody to turn off");
    const many =
      them.length === 1 ? them[0].person.name : plural(them.length, "account");
    const run = async () => {
      const ok = await act(
        them,
        (u) =>
          call(
            (on ? adminActivateUser : adminDeactivateUser)({
              path: { id: u.apiId },
            }),
          ),
        `${many} turned ${on ? "on" : "off"}`,
      );
      if (ok)
        setOpen((o) =>
          o && them.some((u) => u.id === o.user.id)
            ? { ...o, user: { ...o.user, active: on } }
            : o,
        );
    };
    if (on) return void run();
    ask(`Turn off ${many}?`, () => void run(), {
      body: "They're signed out everywhere and can't sign in until you turn it back on. Nothing is deleted.",
      yes: "Turn off",
    });
  };

  const sendCode = (u: TeamUser) =>
    ask(
      `Send ${u.person.name} a reset code?`,
      () =>
        void act(
          [u],
          () => call(adminSendPasswordReset({ path: { id: u.apiId } })),
          `Reset code sent to ${u.email || u.person.name}`,
        ),
      {
        body: "They get an email with a code to choose a new password.",
        yes: "Send code",
      },
    );

  const resetTwoStep = (u: TeamUser) =>
    ask(
      `Reset two-step sign in for ${u.person.name}?`,
      () =>
        void act(
          [u],
          () => call(adminResetUserMfa({ path: { id: u.apiId } })),
          "They can set it up again at their next sign-in",
        ),
      {
        body: "Their old codes stop working. Make sure it's really them asking: this is what protects the account.",
        yes: "Reset",
      },
    );

  const menu = (u: TeamUser): MenuItem[] => [
    { label: "Open", icon: ProfileIcon, onSelect: () => setOpen({ user: u }) },
    {
      label: "Send password reset code",
      icon: SendIcon,
      onSelect: () => sendCode(u),
    },
    ...(u.apiId === me
      ? []
      : [
          u.active
            ? {
                label: "Turn account off",
                icon: LockIcon,
                danger: true,
                divide: true,
                onSelect: () => turn([u], false),
              }
            : {
                label: "Turn account on",
                icon: CheckCircleIcon,
                divide: true,
                onSelect: () => turn([u], true),
              },
        ]),
  ];

  const u = open?.user;
  const roleTab = u && {
    label: "Role on the team",
    content: (
      <TeamRole
        user={u}
        onSave={(what, run) =>
          ask(
            what,
            async () => {
              if (await act([u], run, "Role saved")) setOpen(null);
            },
            {
              body: "They're signed out everywhere, and it counts from their next sign-in.",
              yes: "Save",
            },
          )
        }
      />
    ),
  };

  const panel = (
    <>
      <SidePanel
        open={!!open}
        onClose={() => setOpen(null)}
        title={u?.person.name ?? ""}
        top={
          u && (
            <>
              {u.username && <span>@{u.username}</span>}
              <AccountTag user={u} />
            </>
          )
        }
      >
        {u && (
          <PanelTabs
            key={u.id}
            tabs={[
              ...(roleTab && open.tab === "role" ? [roleTab] : []),
              { label: "Profile", content: <Profile user={u} /> },
              {
                label: "Help with their account",
                content: (
                  <ActionRows
                    items={[
                      {
                        title: "Send a password reset code",
                        does: `An email goes to ${u.email || "them"} with a code to choose a new password.`,
                        button: "Send code",
                        onClick: () => sendCode(u),
                      },
                      ...(role === "Super Admin" && u.teamRole
                        ? [
                            {
                              title: "Reset two-step sign in",
                              does: "If they lost the phone with their codes.",
                              button: "Reset",
                              onClick: () => resetTwoStep(u),
                            },
                          ]
                        : []),
                      ...(u.apiId === me
                        ? []
                        : [
                            u.active
                              ? {
                                  title: "Turn the account off",
                                  does: "They can't sign in until you turn it back on. Nothing is deleted.",
                                  button: "Turn off",
                                  tone: "danger" as const,
                                  onClick: () => turn([u], false),
                                }
                              : {
                                  title: "Turn the account on",
                                  does: "They can sign in and use everything again.",
                                  button: "Turn on",
                                  tone: "dark" as const,
                                  onClick: () => turn([u], true),
                                },
                          ]),
                    ]}
                  />
                ),
              },
              ...(roleTab && role === "Super Admin" && open.tab !== "role"
                ? [roleTab]
                : []),
            ]}
          />
        )}
      </SidePanel>
      {toast}
      {confirm}
    </>
  );

  return {
    open: (user: TeamUser) => setOpen({ user }),
    openRole: (user: TeamUser) => setOpen({ user, tab: "role" }),
    menu,
    turn,
    say,
    panel,
  };
}

export function AccountTag({ user: u }: { user: TeamUser }) {
  return u.active ? <Tag>Active</Tag> : <Tag tone="red">Turned off</Tag>;
}

function Profile({ user: u }: { user: TeamUser }) {
  return (
    <>
      <div className="mb-4 rounded-[10px] border border-(--line) p-4">
        <PersonCell
          person={u.person}
          sub={[u.person.role, u.country].filter(Boolean).join(" · ")}
        />
      </div>
      <Glance
        rows={[
          ["Country", u.country || "—"],
          ["Joined", <When key="j" iso={u.joined} />],
          ["Followers", count(u.followers)],
        ]}
      />
      <div className="mt-6">
        <Details
          rows={[
            ["Email", u.email || "—"],
            ["Phone", u.phone || "—"],
            ["Email confirmed", u.confirmed ? "Yes" : "Not yet"],
            [
              "On the team",
              u.teamRole
                ? [roleName(u.teamRole), u.looksAfter]
                    .filter(Boolean)
                    .join(", ")
                : "No",
            ],
            ["Account number", u.id],
          ]}
        />
      </div>
    </>
  );
}
