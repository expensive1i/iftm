"use client";

import Image from "next/image";
import { useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  ActionRows,
  AdminPage,
  Details,
  Glance,
  ItemCell,
  PanelHeading,
  PersonCell,
  WIDE_COLUMN,
  When,
  useConfirm,
} from "@/components/admin/ui";
import { ButtonLink } from "@/components/dashboard/kit/button";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useToast } from "@/components/dashboard/toast";
import { GroupsIcon, LinkIcon, TrashIcon } from "@/components/icons";
import { useAct } from "@/hooks/use-act";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import { count } from "@/lib/analytics/format";
import {
  call,
  deleteGroup,
  listGroups,
  type Group,
  type ListGroupsData,
} from "@/lib/api";
import { toGroup } from "@/lib/groups/live";

/*
 * Groups: groups people started to track things together. They're live as
 * soon as someone starts one. See what each is about, or delete one that
 * breaks the rules.
 */
type Query = Omit<NonNullable<ListGroupsData["query"]>, "name"> & {
  s?: string;
};

const toRow = (g: Group) => ({ ...toGroup(g), started: g.created_at });
type Row = ReturnType<typeof toRow>;

const load = async ({ s, ...query }: Query) =>
  mapPage(
    await call(
      listGroups({ query: { ...query, name: s } }),
      "We couldn’t load the groups.",
    ),
    toRow,
  );

const kind = (g: Row) => (g.private ? "Private" : "Public");
const about = (g: Row) => [g.category, g.place].filter(Boolean).join(" · ");
const Kind = ({ group }: { group: Row }) => (
  <Tag tone={group.private ? "grey" : "green"}>{kind(group)}</Tag>
);

const columns: Column<Row>[] = [
  {
    key: "name",
    header: "Group",
    className: WIDE_COLUMN,
    csv: (g) => g.name,
    cell: (g) => (
      <ItemCell
        photo={g.photo}
        icon={GroupsIcon}
        title={g.name}
        sub={about(g)}
      />
    ),
  },
  {
    key: "admin",
    header: "Run by",
    wide: true,
    csv: (g) => g.admin.name,
    cell: (g) => <PersonCell person={g.admin} />,
  },
  {
    key: "members",
    header: "Members",
    className: "text-right",
    csv: (g) => g.members,
    cell: (g) => <span className="tabular-nums">{count(g.members)}</span>,
  },
  {
    key: "posts",
    header: "Posts",
    wide: true,
    className: "text-right",
    csv: (g) => g.posts,
    cell: (g) => <span className="tabular-nums">{count(g.posts)}</span>,
  },
  {
    key: "started",
    header: "Started",
    csv: (g) => g.started ?? "",
    cell: (g) => <When iso={g.started} />,
  },
  {
    key: "kind",
    header: "Who can join",
    csv: kind,
    cell: (g) => <Kind group={g} />,
  },
];

export function GroupsAdminPage() {
  const table = useLiveTable(load, () => ({}), { places: "world" });
  const [open, setOpen] = useState<Row | null>(null);
  const [toast, say] = useToast();
  const [confirm, ask] = useConfirm();
  const act = useAct(say, table.reload);

  const del = (g: Row) =>
    ask(
      `Delete ${g.name}?`,
      async () => {
        const ok = await act(
          [g],
          () => call(deleteGroup({ path: { id: g.id } })),
          "Group deleted",
        );
        if (ok) setOpen(null);
      },
      {
        body: `It goes for all ${count(g.members)} members, with everything posted in it. It can't be brought back.`,
        yes: "Delete",
      },
    );

  return (
    <AdminPage
      title="Groups"
      description="Groups people started to track things together. New ones go live right away."
    >
      <DataTable
        live={table}
        columns={columns}
        rowId={(g) => String(g.id)}
        fileName="groups"
        searchPlaceholder="Search by group name"
        onOpen={setOpen}
        card={(g) => <GroupCard group={g} />}
        rowMenu={(g) => [
          {
            label: "See it on the app",
            icon: LinkIcon,
            onSelect: () =>
              void window.open(`/groups/${g.id}`, "_blank", "noopener"),
          },
          {
            label: "Delete",
            icon: TrashIcon,
            danger: true,
            divide: true,
            onSelect: () => del(g),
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
              {about(open) && <span>{about(open)}</span>}
              <Kind group={open} />
            </>
          )
        }
        footer={
          open && (
            <ButtonLink
              href={`/groups/${open.id}`}
              target="_blank"
              variant="outline"
            >
              <LinkIcon className="size-4" />
              See it on the app
            </ButtonLink>
          )
        }
      >
        {open && (
          <>
            {open.cover && (
              <div className="relative mb-4 aspect-[16/7] overflow-hidden rounded-[10px] bg-(--subtle)">
                <Image
                  src={open.cover}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 55vw, 90vw"
                  className="object-cover"
                />
              </div>
            )}
            <Glance
              rows={[
                ["Run by", open.admin.name],
                ["Members", count(open.members)],
                ["Posts", count(open.posts)],
              ]}
            />
            {open.about && (
              <>
                <PanelHeading>What it&apos;s about</PanelHeading>
                <p className="text-[0.9375rem] leading-7 [overflow-wrap:anywhere] whitespace-pre-line text-foreground/85">
                  {open.about}
                </p>
              </>
            )}
            <PanelHeading>Details</PanelHeading>
            <Details
              rows={[
                ["Topic", open.category || "—"],
                ["Place", open.place || "—"],
                ["Started", <When key="s" iso={open.started} />],
                ["Who can join", kind(open)],
              ]}
            />
            <PanelHeading>Delete the group</PanelHeading>
            <ActionRows
              items={[
                {
                  title: "Delete it",
                  does: "Only when it breaks the rules. It can't be brought back.",
                  button: "Delete",
                  tone: "danger",
                  onClick: () => del(open),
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

/** A group in the grid view: its photo, name, about line and members. */
function GroupCard({ group: g }: { group: Row }) {
  return (
    <article className="flex h-full flex-col p-3">
      <span className="relative grid aspect-[16/9] place-items-center overflow-hidden rounded-[7px] bg-(--hover) text-muted">
        {g.photo ? (
          <Image
            src={g.photo}
            alt=""
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 40vw, 90vw"
            className="object-cover"
          />
        ) : (
          <GroupsIcon className="size-6" />
        )}
      </span>
      <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
        <p className="truncate text-[0.6875rem] font-semibold text-muted">
          {about(g)}
        </p>
        <h3 className="row-title mt-1 truncate text-sm font-semibold text-foreground">
          {g.name}
        </h3>
        <p className="mt-1 mb-3 line-clamp-2 text-xs leading-5 text-foreground/70">
          {g.about}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-(--line) pt-2.5">
          <span className="text-xs text-foreground/70 tabular-nums">
            {count(g.members)} {g.members === 1 ? "member" : "members"}
          </span>
          <Kind group={g} />
        </div>
      </div>
    </article>
  );
}
