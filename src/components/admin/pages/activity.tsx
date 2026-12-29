"use client";

import { useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminPage,
  Details,
  PanelHeading,
  PersonCell,
  WIDE_COLUMN,
} from "@/components/admin/ui";
import { Button } from "@/components/dashboard/kit/button";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import {
  adminListAuditLogs,
  call,
  type AdminListAuditLogsData,
  type AuditLogEntry,
} from "@/lib/api";
import type { Person } from "@/lib/dashboard/sample";

/*
 * Admin activity: every decision the team made, who made it and when.
 * Nothing here can be changed or deleted.
 */
type Query = Omit<
  NonNullable<AdminListAuditLogsData["query"]>,
  "from" | "to"
> & {
  /** Only the last so many days. */
  days?: number;
};

const load = async ({ days, ...query }: Query) =>
  mapPage(
    await call(
      adminListAuditLogs({
        query: {
          ...query,
          ...(days && {
            from: new Date(Date.now() - days * 86_400_000).toISOString(),
          }),
        },
      }),
      "We couldn’t load the activity.",
    ),
    toEntry,
  );

/** "report.request_info" → "Report request info". */
const words = (code: string) => {
  const w = code.replace(/[._:-]+/g, " ").trim();
  return w[0] ? w[0].toUpperCase() + w.slice(1) : "—";
};

const clock = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const toEntry = (a: AuditLogEntry) => ({
  id: String(a.id),
  did: words(a.action),
  /** What it was done to: "Report 41". */
  item: a.target_type
    ? [words(a.target_type), a.target_id].filter(Boolean).join(" ")
    : "",
  area: a.target_type ?? "",
  who: a.actor
    ? ({
        id: a.actor.id,
        handle: a.actor.email,
        name: a.actor.name.trim() || a.actor.email,
        role: a.actor_roles ?? "",
        place: "",
        tone: "#D3000F",
      } satisfies Person)
    : null,
  email: a.actor?.email ?? "",
  when: clock.format(new Date(a.created_at)),
  address: a.ip_address ?? "",
  details:
    typeof a.details === "string"
      ? ([["Note", a.details]] as [string, string][])
      : Object.entries(a.details ?? {}).map(([k, v]): [string, string] => [
          words(k),
          v === null || v === ""
            ? "—"
            : typeof v === "object"
              ? JSON.stringify(v)
              : String(v),
        ]),
});
type Entry = ReturnType<typeof toEntry>;

/** A person in the Who filter, with their number to ask the API by. */
const label = (p: Person) => `${p.name} (${p.id})`;
const idIn = (picked?: string) =>
  Number(picked?.match(/\((\d+)\)$/)?.[1]) || undefined;

const columns: Column<Entry>[] = [
  {
    key: "did",
    header: "What happened",
    className: WIDE_COLUMN,
    csv: (a) => a.did,
    cell: (a) => (
      <span className="block min-w-0">
        <span className="row-title block truncate font-semibold text-foreground">
          {a.did}
        </span>
        {a.item && (
          <span className="block truncate text-[0.6875rem] text-muted">
            {a.item}
          </span>
        )}
      </span>
    ),
  },
  {
    key: "item",
    header: "Item",
    extra: true,
    csv: (a) => a.item,
    cell: (a) => a.item,
  },
  {
    key: "who",
    header: "Who did it",
    csv: (a) => a.who?.name ?? "The system",
    cell: (a) =>
      a.who ? (
        <PersonCell person={a.who} sub={a.who.role} />
      ) : (
        <span className="text-foreground/70">The system</span>
      ),
  },
  {
    key: "when",
    header: "When",
    csv: (a) => a.when,
    cell: (a) => (
      <span className="whitespace-nowrap text-foreground/70">{a.when}</span>
    ),
  },
];

const uniq = (list: string[]) => [...new Set(list.filter(Boolean))].sort();

export function ActivityPage() {
  const table = useLiveTable(load, ({ tab, picked }) => ({
    days: Number(tab) || undefined,
    actor_id: idIn(picked.who),
    target_type: picked.area,
  }));
  const [open, setOpen] = useState<Entry | null>(null);
  const { picked } = table;

  return (
    <AdminPage
      title="Admin activity"
      description="Every decision the team made, who made it and when. Nothing here can be changed or deleted."
    >
      <DataTable
        live={table}
        columns={columns}
        rowId={(a) => a.id}
        fileName="admin-activity"
        searchable={false}
        tabs={[
          { key: "", label: "All time" },
          { key: "1", label: "Last 24 hours" },
          { key: "7", label: "Last 7 days" },
          { key: "30", label: "Last 30 days" },
        ]}
        // The choices come from the rows on screen, plus what's picked now.
        filters={[
          {
            key: "who",
            label: "Who",
            options: uniq([
              ...table.rows.map((a) => (a.who ? label(a.who) : "")),
              picked.who,
            ]),
          },
          {
            key: "area",
            label: "About",
            options: uniq([...table.rows.map((a) => a.area), picked.area]),
          },
        ]}
        onOpen={setOpen}
      />

      <SidePanel
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.did ?? ""}
        top={
          open && (
            <>
              <span>{open.when}</span>
              {open.area && (
                <Tag tone="grey" dot={false}>
                  {words(open.area)}
                </Tag>
              )}
            </>
          )
        }
      >
        {open && (
          <>
            <PanelHeading>Who did it</PanelHeading>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-(--line) p-4">
              {open.who ? (
                <>
                  <PersonCell person={open.who} sub={open.email} />
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => {
                      table.set({ picked: { who: label(open.who!) } });
                      setOpen(null);
                    }}
                  >
                    See all they did
                  </Button>
                </>
              ) : (
                <span className="text-sm font-semibold">The system</span>
              )}
            </div>
            <PanelHeading>What happened</PanelHeading>
            <Details
              rows={[
                ["Action", open.did],
                ["Done to", open.item || "—"],
                ["When", open.when],
                ["From address", open.address || "—"],
                ...open.details,
                ["Record number", open.id],
              ]}
            />
          </>
        )}
      </SidePanel>
    </AdminPage>
  );
}
