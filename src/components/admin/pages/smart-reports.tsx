"use client";

import Image from "next/image";
import { useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminPage,
  Decisions,
  Details,
  Glance,
  ItemCell,
  PanelHeading,
  PanelTabs,
  PersonCell,
  Stat,
  StatStrip,
  WIDE_COLUMN,
  When,
  plural,
  useConfirm,
} from "@/components/admin/ui";
import { Area } from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { SidePanel } from "@/components/dashboard/kit/side-panel";
import { Tag } from "@/components/dashboard/kit/tag";
import { useToast } from "@/components/dashboard/toast";
import {
  CheckCircleIcon,
  CloseIcon,
  CommentIcon,
  SmartReportIcon,
} from "@/components/icons";
import { ReportCard } from "@/components/smart-report/report-card";
import { useAct } from "@/hooks/use-act";
import { figure, useDashboard } from "@/hooks/use-dashboard";
import { useLiveTable } from "@/hooks/use-live-table";
import { mapPage } from "@/hooks/use-pages";
import {
  reportPlace,
  SOURCES,
  toTeamReport,
  type TeamReport,
} from "@/lib/admin/reports";
import {
  adminApproveReport,
  adminListReports,
  adminRejectReport,
  adminRequestReportInfo,
  call,
  type AdminListReportsData,
} from "@/lib/api";
import { DELIVERY, REVIEW } from "@/lib/reports/live";

/*
 * Smart reports: everything people sent through Smart report, oldest
 * first. Read each one, then publish it, ask the person for more, or say
 * why it can't go up. The person sees what the team writes to them.
 */
type Query = NonNullable<AdminListReportsData["query"]>;
type Review = TeamReport["review"];

const load = async (query: Query) =>
  mapPage(
    await call(adminListReports({ query }), "We couldn’t load the reports."),
    toTeamReport,
  );

const keyOf = <K extends string>(names: Record<K, string>, name: string) =>
  (Object.keys(names) as K[]).find((k) => names[k] === name);

const TABS: { key: Review | ""; label: string }[] = [
  { key: "pending", label: REVIEW.pending.label },
  { key: "needs_info", label: REVIEW.needs_info.label },
  { key: "approved", label: REVIEW.approved.label },
  { key: "rejected", label: REVIEW.rejected.label },
  { key: "", label: "All reports" },
];

const how = (r: TeamReport) =>
  DELIVERY.find((d) => d.key === r.delivery)?.label ?? "";

export function SmartReportsPage() {
  const figures = useDashboard();
  const counts = figures.item?.reports;
  const table = useLiveTable(
    load,
    ({ tab, picked }) => ({
      status: (tab || undefined) as Query["status"],
      source: keyOf(SOURCES, picked.source),
      delivery_status: DELIVERY.find((d) => d.label === picked.delivery)?.key,
    }),
    { tab: "pending", places: "nigeria" },
  );
  const [open, setOpen] = useState<{
    report: TeamReport;
    /** The decision they came to write a note for. */
    asking?: Writing;
  } | null>(null);
  const [toast, say] = useToast();
  const [confirm, ask] = useConfirm();
  const act = useAct(say, () => {
    table.reload();
    figures.again();
  });

  const decide = async (
    reports: TeamReport[],
    review: Exclude<Review, "pending">,
    note = "",
  ) => {
    const send = {
      approved: adminApproveReport,
      needs_info: adminRequestReportInfo,
      rejected: adminRejectReport,
    }[review];
    const done = {
      approved: `${plural(reports.length, "report")} published`,
      needs_info: "We've asked the person for more",
      rejected: "Not accepted. The person can see why",
    }[review];
    const ok = await act(
      reports,
      // An empty note isn't allowed; publishing may go without one.
      (r) =>
        call(
          send({
            path: { id: r.apiId },
            body: note ? { note } : ({} as { note: string }),
          }),
        ),
      done,
    );
    if (ok)
      setOpen((o) =>
        o && reports.some((r) => r.id === o.report.id)
          ? { report: { ...o.report, review, note } }
          : o,
      );
    return ok;
  };

  const columns: Column<TeamReport>[] = [
    {
      key: "project",
      header: "Report",
      className: WIDE_COLUMN,
      csv: (r) => `${r.id} ${r.project}`,
      cell: (r) => (
        <ItemCell
          photo={r.photo}
          icon={SmartReportIcon}
          title={r.project}
          sub={`${r.id} · ${reportPlace(r)}`}
        />
      ),
    },
    {
      key: "sender",
      header: "Sent by",
      wide: true,
      csv: (r) => r.sender?.name ?? "",
      cell: (r) => (
        <PersonCell
          person={r.sender}
          sub={r.anonymous ? "Asked not to be named" : undefined}
        />
      ),
    },
    {
      key: "delivery",
      header: "The project is",
      wide: true,
      csv: how,
      cell: (r) => <span className="text-foreground/80">{how(r)}</span>,
    },
    {
      key: "place",
      header: "Place",
      extra: true,
      csv: reportPlace,
      cell: reportPlace,
    },
    {
      key: "story",
      header: "What they saw",
      extra: true,
      csv: (r) => r.story,
      cell: (r) => r.story,
    },
    {
      key: "source",
      header: "Came from",
      extra: true,
      csv: (r) => r.source,
      cell: (r) => r.source,
    },
    {
      key: "sent",
      header: "Sent",
      csv: (r) => r.sentAt,
      cell: (r) => <When iso={r.sentAt} />,
    },
    {
      key: "review",
      header: "Status",
      csv: (r) => REVIEW[r.review].label,
      cell: (r) => <Review report={r} />,
    },
  ];

  return (
    <AdminPage
      title="Smart reports"
      description="Read what people reported and decide what gets published."
    >
      <StatStrip>
        <Stat
          label="Waiting for review"
          art="clock"
          value={figure(counts?.pending)}
          note="Oldest first is fairest"
        />
        <Stat
          label="More info asked"
          art="chat"
          value={figure(counts?.needs_info)}
          note="Waiting on the person"
        />
        <Stat
          label="Published"
          art="done"
          value={figure(counts?.approved)}
          note="Everyone can read these"
        />
        <Stat
          label="Not accepted"
          art="report"
          value={figure(counts?.rejected)}
          note={counts ? `${figure(counts.total)} reports in all` : undefined}
        />
      </StatStrip>

      <DataTable
        live={table}
        columns={columns}
        rowId={(r) => r.id}
        fileName="smart-reports"
        searchPlaceholder="Search by project or words in the report"
        tabs={TABS}
        filters={[
          {
            key: "delivery",
            label: "How the project is",
            options: DELIVERY.map((d) => d.label),
          },
          {
            key: "source",
            label: "Came from",
            options: Object.values(SOURCES),
          },
        ]}
        onOpen={(report) => setOpen({ report })}
        card={(r) => <Card report={r} />}
        rowMenu={(r) => [
          ...(r.review !== "approved"
            ? [
                {
                  label: "Publish",
                  icon: CheckCircleIcon,
                  onSelect: () => void decide([r], "approved"),
                },
              ]
            : []),
          {
            label: "Ask for more info",
            icon: CommentIcon,
            onSelect: () => setOpen({ report: r, asking: "needs_info" }),
          },
          ...(r.review !== "rejected"
            ? [
                {
                  label: "Don't accept",
                  icon: CloseIcon,
                  danger: true,
                  divide: true,
                  onSelect: () => setOpen({ report: r, asking: "rejected" }),
                },
              ]
            : []),
        ]}
        bulk={[
          {
            label: "Publish",
            icon: CheckCircleIcon,
            run: (ids) => {
              const picked = table.rows.filter(
                (r) => ids.includes(r.id) && r.review !== "approved",
              );
              if (!picked.length) return say("Those are published already");
              ask(
                `Publish ${plural(picked.length, "report")}?`,
                () => void decide(picked, "approved"),
                {
                  body: "Everyone can read them. Names are never shown.",
                  yes: "Publish",
                },
              );
            },
          },
        ]}
        empty={
          table.tab === "pending"
            ? "Nothing waiting. All caught up."
            : undefined
        }
      />

      <SidePanel
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.report.project ?? ""}
        top={
          open && (
            <>
              <span>{open.report.id}</span>
              <Review report={open.report} />
            </>
          )
        }
      >
        {open && (
          <Report
            key={`${open.report.id} ${open.asking}`}
            report={open.report}
            start={open.asking}
            onDecide={(review, note) => decide([open.report], review, note)}
          />
        )}
      </SidePanel>
      {toast}
      {confirm}
    </AdminPage>
  );
}

function Review({ report: r }: { report: TeamReport }) {
  return <Tag tone={REVIEW[r.review].tone}>{REVIEW[r.review].label}</Tag>;
}

/* ---------- One report in the side panel ---------- */

type Writing = "needs_info" | "rejected";

function Report({
  report: r,
  start,
  onDecide,
}: {
  report: TeamReport;
  start?: Writing;
  onDecide: (
    review: Exclude<Review, "pending">,
    note?: string,
  ) => Promise<boolean>;
}) {
  const decide = <Decide report={r} start={start} onDecide={onDecide} />;
  const read = (
    <>
      <Glance
        rows={[
          ["Where", reportPlace(r)],
          ["Sent by", r.sender?.name ?? "No name given"],
          ["Came from", r.source],
        ]}
      />
      <PanelHeading>As people will see it</PanelHeading>
      <ReportCard report={r} className="border border-(--line)" />
      <PanelHeading>What should happen to it?</PanelHeading>
      {decide}
    </>
  );
  const details = (
    <Details
      rows={[
        ["How the project is", how(r)],
        ["State", r.state || "—"],
        ["Local government", r.lga || "—"],
        ["Zone", r.zone || "—"],
        ["Day it was sent", <When key="s" iso={r.sentAt} />],
        ["Decided on", <When key="d" iso={r.decidedAt} />],
        [
          "Sent by",
          <PersonCell
            key="p"
            person={r.sender}
            sub={r.anonymous ? "Asked not to be named" : undefined}
          />,
        ],
        ["Email", r.email || "—"],
        ["Phone", r.phone || "—"],
        ["Reference number", r.id],
      ]}
    />
  );
  return (
    <PanelTabs
      tabs={[
        // Coming from "Ask for more info": straight to the note.
        ...(start ? [{ label: "Decide", content: decide }] : []),
        { label: "Report", content: read },
        { label: "All details", content: details },
      ]}
    />
  );
}

const NOTES: Record<Writing, { label: string; hint: string; send: string }> = {
  needs_info: {
    label: "What do you need to know?",
    hint: "They'll see this and can add to their report.",
    send: "Ask them",
  },
  rejected: {
    label: "Why can't it go up?",
    hint: "They'll see this on their report.",
    send: "Don't accept",
  },
};

function Decide({
  report: r,
  start,
  onDecide,
}: {
  report: TeamReport;
  start?: Writing;
  onDecide: Parameters<typeof Report>[0]["onDecide"];
}) {
  const [writing, setWriting] = useState<Writing | undefined>(start);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async (review: Exclude<Review, "pending">, words?: string) => {
    setBusy(true);
    const ok = await onDecide(review, words);
    setBusy(false);
    if (ok) {
      setWriting(undefined);
      setNote("");
    }
  };

  return (
    <>
      {r.note && (
        <p className="mb-5 rounded-[10px] bg-(--hover) px-4 py-3 text-[0.8125rem] leading-5 text-foreground/80">
          <span className="font-semibold text-foreground">
            What we wrote to them:
          </span>{" "}
          {r.note}
        </p>
      )}
      <Decisions
        items={[
          {
            key: "approved",
            label: "Publish",
            does: "Everyone can read it. Who sent it is never shown.",
            icon: CheckCircleIcon,
            tone: "dark",
            chosen: r.review === "approved",
            onClick: () => {
              if (r.review === "approved" || busy) return;
              setWriting(undefined);
              void send("approved");
            },
          },
          {
            key: "needs_info",
            label: "Ask for more",
            does: "It stays private while the person adds to it.",
            icon: CommentIcon,
            tone: "outline",
            chosen: r.review === "needs_info",
            onClick: () => setWriting("needs_info"),
          },
          {
            key: "rejected",
            label: "Don't accept",
            does: "It's not published. The person sees why.",
            icon: CloseIcon,
            tone: "danger",
            chosen: r.review === "rejected",
            onClick: () => setWriting("rejected"),
          },
        ]}
      />
      {writing && (
        <form
          className="mt-5 space-y-3 rounded-[10px] border border-(--line) p-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy && note.trim().length >= 3)
              void send(writing, note.trim());
          }}
        >
          <Area
            key={writing}
            autoFocus
            label={NOTES[writing].label}
            hint={NOTES[writing].hint}
            rows={3}
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setWriting(undefined)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy || note.trim().length < 3}>
              {busy ? "Sending…" : NOTES[writing].send}
            </Button>
          </div>
        </form>
      )}
    </>
  );
}

/** A report in the grid view: its photo, name, place, and where it is. */
function Card({ report: r }: { report: TeamReport }) {
  return (
    <article className="flex h-full flex-col p-3">
      <span className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[7px] bg-(--hover) text-muted">
        {r.photo ? (
          <Image
            src={r.photo}
            alt=""
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 40vw, 90vw"
            className="object-cover"
          />
        ) : (
          <SmartReportIcon className="size-6" />
        )}
      </span>
      <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
        <p className="text-[0.6875rem] font-semibold text-muted">
          {r.id} · {how(r)}
        </p>
        <h3 className="row-title mt-1 line-clamp-2 text-sm/5 font-semibold text-foreground">
          {r.project}
        </h3>
        <p className="mt-1 mb-3 truncate text-xs text-muted">
          {reportPlace(r)} · <When iso={r.sentAt} />
        </p>
        <div className="mt-auto border-t border-(--line) pt-2.5">
          <Review report={r} />
        </div>
      </div>
    </article>
  );
}
