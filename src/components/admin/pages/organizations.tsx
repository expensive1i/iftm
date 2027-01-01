"use client";

import { useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  ActionRows,
  AdminPage,
  Details,
  ItemCell,
  PanelHeading,
  WIDE_COLUMN,
  When,
  plural,
  useConfirm,
} from "@/components/admin/ui";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useToast } from "@/components/dashboard/toast";
import {
  CheckCircleIcon,
  LockIcon,
  OrganizationsIcon,
} from "@/components/icons";
import { useAct } from "@/hooks/use-act";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import { countryName } from "@/lib/admin/people";
import {
  adminActivateOrganization,
  adminDeactivateOrganization,
  adminListOrganizations,
  call,
  type AdminListOrganizationsData,
  type AdminOrganization,
} from "@/lib/api";

/*
 * Organizations: civil society groups, media and agencies on the platform.
 * See who runs each one, and turn one off or on.
 */
type Query = NonNullable<AdminListOrganizationsData["query"]>;

const toRow = (o: AdminOrganization) => ({
  id: String(o.id),
  apiId: o.id,
  name: o.name.trim(),
  owner: `${o.owner.first_name} ${o.owner.last_name}`.trim(),
  ownerEmail: o.owner.email,
  email: o.email ?? "",
  phone: o.phone ?? "",
  country: countryName(o.owner.country_id),
  active: o.is_active,
  joined: o.created_at,
});
type Org = ReturnType<typeof toRow>;

const load = async (query: Query) =>
  mapPage(
    await call(
      adminListOrganizations({ query }),
      "We couldn’t load the organizations.",
    ),
    toRow,
  );

const status = (o: Org) => (o.active ? "Active" : "Turned off");
const Status = ({ org }: { org: Org }) => (
  <Tag tone={org.active ? "green" : "red"}>{status(org)}</Tag>
);

const columns: Column<Org>[] = [
  {
    key: "name",
    header: "Organization",
    className: WIDE_COLUMN,
    csv: (o) => o.name,
    cell: (o) => (
      <ItemCell icon={OrganizationsIcon} title={o.name} sub={o.country} />
    ),
  },
  {
    key: "owner",
    header: "Run by",
    csv: (o) => o.owner,
    cell: (o) => (
      <span className="whitespace-nowrap text-foreground/80">
        {o.owner || "—"}
      </span>
    ),
  },
  {
    key: "email",
    header: "Email",
    wide: true,
    csv: (o) => o.email || o.ownerEmail,
    cell: (o) => (
      <span className="text-foreground/80">{o.email || o.ownerEmail}</span>
    ),
  },
  {
    key: "phone",
    header: "Phone",
    extra: true,
    csv: (o) => o.phone,
    cell: (o) => o.phone,
  },
  {
    key: "joined",
    header: "Joined",
    csv: (o) => o.joined ?? "",
    cell: (o) => <When iso={o.joined} />,
  },
  {
    key: "status",
    header: "Status",
    csv: status,
    cell: (o) => <Status org={o} />,
  },
];

export function OrganizationsAdminPage() {
  const table = useLiveTable(
    load,
    ({ tab }) => ({ active: (tab || undefined) as Query["active"] }),
    { places: "world" },
  );
  const [open, setOpen] = useState<Org | null>(null);
  const [toast, say] = useToast();
  const [confirm, ask] = useConfirm();
  const act = useAct(say, table.reload);

  const turn = (orgs: Org[], on: boolean) => {
    const them = orgs.filter((o) => o.active !== on);
    if (!them.length) return say(`Those are ${on ? "on" : "off"} already`);
    const many =
      them.length === 1 ? them[0].name : plural(them.length, "organization");
    const run = async () => {
      const ok = await act(
        them,
        (o) =>
          call(
            (on ? adminActivateOrganization : adminDeactivateOrganization)({
              path: { id: o.apiId },
            }),
          ),
        `${many} turned ${on ? "on" : "off"}`,
      );
      if (ok)
        setOpen((o) =>
          o && them.some((x) => x.id === o.id) ? { ...o, active: on } : o,
        );
    };
    if (on) return void run();
    ask(`Turn off ${many}?`, () => void run(), {
      body: "You can turn it back on at any time. Nothing is deleted.",
      yes: "Turn off",
    });
  };
  const picked = (ids: string[]) =>
    table.rows.filter((o) => ids.includes(o.id));

  return (
    <AdminPage
      title="Organizations"
      description="Civil society groups, media and agencies on the platform."
    >
      <DataTable
        live={table}
        columns={columns}
        rowId={(o) => o.id}
        fileName="organizations"
        searchPlaceholder="Search by name"
        tabs={[
          { key: "", label: "All organizations" },
          { key: "true", label: "Active" },
          { key: "false", label: "Turned off" },
        ]}
        onOpen={setOpen}
        rowMenu={(o) => [
          o.active
            ? {
                label: "Turn off",
                icon: LockIcon,
                danger: true,
                onSelect: () => turn([o], false),
              }
            : {
                label: "Turn on",
                icon: CheckCircleIcon,
                onSelect: () => turn([o], true),
              },
        ]}
        bulk={[
          {
            label: "Turn on",
            icon: CheckCircleIcon,
            run: (ids) => turn(picked(ids), true),
          },
          {
            label: "Turn off",
            icon: LockIcon,
            danger: true,
            run: (ids) => turn(picked(ids), false),
          },
        ]}
      />

      <SidePanel
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.name ?? ""}
        top={
          open && (
            <>
              {open.country && <span>{open.country}</span>}
              <Status org={open} />
            </>
          )
        }
      >
        {open && (
          <>
            <Details
              rows={[
                ["Run by", open.owner || "—"],
                ["Their email", open.ownerEmail || "—"],
                ["Organization email", open.email || "—"],
                ["Phone", open.phone || "—"],
                ["Country", open.country || "—"],
                ["Joined", <When key="j" iso={open.joined} />],
              ]}
            />
            <PanelHeading>On the platform</PanelHeading>
            <ActionRows
              items={[
                open.active
                  ? {
                      title: "Turn it off",
                      does: "You can turn it back on. Nothing is deleted.",
                      button: "Turn off",
                      tone: "danger",
                      onClick: () => turn([open], false),
                    }
                  : {
                      title: "Turn it on",
                      does: "It can be used again.",
                      button: "Turn on",
                      tone: "dark",
                      onClick: () => turn([open], true),
                    },
              ]}
            />
          </>
        )}
      </SidePanel>
      {toast}
      {confirm}
    </AdminPage>
  );
}
