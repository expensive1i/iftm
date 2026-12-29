"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { FilterPill, FilterPills } from "@/components/dashboard/filter-pills";
import { Button, ButtonLink } from "@/components/dashboard/kit/button";
import { Tag } from "@/components/dashboard/kit/tag";
import { useConfirm } from "@/components/dashboard/kit/use-confirm";
import { useToast } from "@/components/dashboard/toast";
import {
  Empty,
  PageGrid,
  PageIntro,
  Tabs,
  Toolbar,
} from "@/components/dashboard/ui";
import { EditIcon, TrashIcon } from "@/components/icons";
import { ReportCard } from "@/components/smart-report/report-card";
import { useDebounced } from "@/hooks/use-debounced";
import { usePlaces } from "@/hooks/use-places";
import { useMyReports, useReports, type Reports } from "@/hooks/use-reports";
import { call, deleteReport } from "@/lib/api";
import { useDraft } from "@/lib/reports/draft";
import { DELIVERY, REVIEW, type LiveReport } from "@/lib/reports/live";

const TABS = [
  { key: "/smart-report", label: "New report" },
  { key: "/smart-report/mine", label: "My reports" },
  { key: "/smart-report/published", label: "Published" },
] as const;

/** The three Smart report pages: the title, the tabs, then the page. */
export function ReportPage({
  at,
  aside,
  children,
}: {
  at: (typeof TABS)[number]["key"];
  aside?: ReactNode;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <PageGrid
      top={
        <>
          <PageIntro
            title="Smart report"
            description="Tell us what you saw at a public project. Our team checks every report before it’s published."
          />
          <Tabs
            label="Smart reports"
            tabs={TABS}
            value={at}
            onChange={(to) => router.push(to)}
          />
        </>
      }
      aside={aside}
    >
      {children}
    </PageGrid>
  );
}

/** Reports one under another, and what to say when there are none. */
function ReportList({
  reports,
  empty,
  children,
}: {
  reports: Reports;
  empty: ReactNode;
  children: (r: LiveReport) => ReactNode;
}) {
  if (reports.problem)
    return (
      <Empty title={reports.problem}>
        <Button variant="outline" size="md" onClick={reports.retry}>
          Try again
        </Button>
      </Empty>
    );
  if (!reports.list.length)
    return reports.loading ? <Empty title="Loading reports…" /> : empty;
  return (
    <div className="space-y-3" aria-busy={reports.loading}>
      {reports.list.map(children)}
      {reports.more && (
        <Button
          variant="outline"
          block
          disabled={reports.adding}
          onClick={reports.more}
        >
          {reports.adding ? "Loading…" : "Show more reports"}
        </Button>
      )}
    </div>
  );
}

/** /smart-report/mine: what you sent and what our team said. */
export function MyReports() {
  const router = useRouter();
  const reports = useMyReports();
  const { edit } = useDraft();
  const [toast, notify] = useToast();
  const [confirm, ask] = useConfirm();

  const remove = async (r: LiveReport, apiId: number) => {
    const done = await call(
      deleteReport({ path: { id: apiId } }),
      "We couldn’t delete your report. Please try again.",
    );
    if (done.ok) reports.remove(r.id);
    notify(done.ok ? "Report deleted" : done.message);
  };

  return (
    <ReportPage at="/smart-report/mine">
      <ReportList
        reports={reports}
        empty={
          <Empty title="No reports yet">
            <p>The reports you send, and what our team says, show here.</p>
            <ButtonLink href="/smart-report" size="md" className="mt-4">
              Write a report
            </ButtonLink>
          </Empty>
        }
      >
        {(r) => {
          const m = r.mine;
          if (!m) return null;
          // The API only deletes reports still waiting for review.
          const canDelete = m.review === "pending";
          return (
            <ReportCard
              key={r.id}
              report={r}
              badge={
                <Tag tone={REVIEW[m.review].tone}>{REVIEW[m.review].label}</Tag>
              }
            >
              {m.note && (
                <p className="mt-3 rounded-md bg-(--subtle) px-3 py-2.5 text-[0.8125rem] [overflow-wrap:anywhere] text-foreground/80">
                  <span className="font-semibold text-foreground">
                    Our team:
                  </span>{" "}
                  {m.note}
                </p>
              )}
              {(m.canEdit || canDelete) && (
                <footer className="mt-3 -mb-2 flex gap-1 border-t border-(--line) pt-2">
                  {m.canEdit && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        edit(r);
                        router.push("/smart-report");
                      }}
                    >
                      <EditIcon className="size-4" />
                      {m.review === "needs_info" ? "Add the info" : "Edit"}
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        ask(
                          "Delete this report?",
                          () => void remove(r, m.apiId),
                          {
                            body: "Our team won’t see it any more. You can’t undo this.",
                            yes: "Delete",
                          },
                        )
                      }
                    >
                      <TrashIcon className="size-4" />
                      Delete
                    </Button>
                  )}
                </footer>
              )}
            </ReportCard>
          );
        }}
      </ReportList>
      {toast}
      {confirm}
    </ReportPage>
  );
}

/** /smart-report/published: reports our team approved, for everyone. */
export function PublishedReports() {
  const [q, setQ] = useState("");
  const [state, setState] = useState("");
  const [how, setHow] = useState("");
  const s = useDebounced(q.trim());
  const { states } = usePlaces(1);
  const active = [state, how].filter(Boolean).length;
  const reports = useReports({
    per_page: 10,
    s: s || undefined,
    state_id: Number(states.find((x) => x.label === state)?.value) || undefined,
    delivery_status: DELIVERY.find((x) => x.label === how)?.key,
  });

  return (
    <ReportPage at="/smart-report/published">
      <Toolbar
        value={q}
        onChange={setQ}
        placeholder="Search reports"
        filterCount={active}
      >
        <FilterPills
          active={active}
          onClear={() => {
            setState("");
            setHow("");
          }}
        >
          <FilterPill
            label="State"
            allLabel="All states"
            value={state}
            onChange={setState}
            options={states.map((x) => x.label)}
          />
          <FilterPill
            label="Project"
            allLabel="All projects"
            value={how}
            onChange={setHow}
            options={DELIVERY.map((x) => x.label)}
          />
        </FilterPills>
      </Toolbar>
      <ReportList
        reports={reports}
        empty={
          s || active ? (
            <Empty title="No reports match">
              Try other words or clear the filters.
            </Empty>
          ) : (
            <Empty title="No published reports yet">
              Reports show here once our team has checked them.
            </Empty>
          )
        }
      >
        {(r) => <ReportCard key={r.id} report={r} />}
      </ReportList>
    </ReportPage>
  );
}
