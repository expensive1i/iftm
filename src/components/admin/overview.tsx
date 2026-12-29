"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { PeopleBars, ReportSplit, SourceBars } from "@/components/admin/charts";
import type { StatArtName } from "@/components/admin/stat-art";
import {
  Card,
  ItemCell,
  PersonCell,
  Stat,
  StatStrip,
  When,
  plural,
} from "@/components/admin/ui";
import { Button } from "@/components/dashboard/kit/button";
import { SmartReportIcon } from "@/components/icons";
import { figure, useDashboard, usePeopleStats } from "@/hooks/use-dashboard";
import { mapOne, useOne } from "@/hooks/use-one";
import { mapPage } from "@/hooks/use-pages";
import { useAdminMe, useAdminRole } from "@/lib/admin/me";
import { countryName } from "@/lib/admin/people";
import { reportPlace, toTeamReport } from "@/lib/admin/reports";
import { adminListReports, call } from "@/lib/api";
import { toPerson } from "@/lib/people/live";

/*
 * The admin's home. Read top to bottom it answers:
 *   1. What needs me today? (reports to review, and what's hidden)
 *   2. How are we doing? (four figures, with what's new this week)
 *   3. What became of the Smart reports, and where do they come from?
 *   4. Who has waited longest, and who just joined?
 */
const noop = () => () => {};
function greetingNow() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

const loadWaiting = async () =>
  mapOne(
    mapPage(
      await call(
        adminListReports({ query: { status: "pending", per_page: 6 } }),
        "We couldn’t load the reports.",
      ),
      toTeamReport,
    ),
    (rows) => rows,
  );

export function AdminOverview() {
  const me = useAdminMe();
  const { role } = useAdminRole();
  const admin = role !== "Moderator";
  const { item, problem, again } = useDashboard();
  const { reports, stats } = item ?? {};
  // The greeting follows the admin's own clock in the browser; the server
  // (and the first paint) says "Welcome back", so nothing reads the clock
  // while the page is prerendered.
  const greeting = useSyncExternalStore(
    noop,
    greetingNow,
    () => "Welcome back",
  );
  const waiting =
    reports &&
    stats &&
    reports.pending +
      stats.flagged_posts_count +
      stats.flagged_comments_count +
      stats.flagged_campaigns_count;

  const queues: {
    label: string;
    n?: number;
    href?: string;
    art: StatArtName;
    line: string;
  }[] = [
    {
      label: "Smart reports to review",
      n: reports?.pending,
      href: "/admin/smart-reports",
      art: "report",
      line: "Read and decide",
    },
    {
      label: "Hidden posts",
      n: stats?.flagged_posts_count,
      href: "/admin/reported",
      art: "flag",
      line: "Put back or delete",
    },
    {
      label: "Hidden comments",
      n: stats?.flagged_comments_count,
      href: "/admin/reported",
      art: "chat",
      line: "Put back or delete",
    },
    {
      label: "Hidden campaigns",
      n: stats?.flagged_campaigns_count,
      href: "/admin/reported",
      art: "campaign",
      line: "Put back or delete",
    },
  ];

  return (
    <div className="space-y-3 px-3 pt-4 pb-8 lg:pt-7">
      <header className="pb-1">
        <h1 className="text-2xl font-bold text-foreground">
          {greeting}, {me.name.split(" ")[0]}
        </h1>
        <p className="mt-0.5 text-sm text-muted">
          {waiting === undefined
            ? "Here's how things stand."
            : waiting
              ? `${plural(waiting, "thing is", "things are")} waiting on the team.`
              : "Nothing is waiting on the team."}
        </p>
      </header>

      {problem && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[7px] bg-(--card) px-5 py-4 text-sm text-foreground"
        >
          {problem}
          <Button variant="outline" size="md" onClick={again}>
            Try again
          </Button>
        </div>
      )}

      <StatStrip>
        {queues.map((q) => (
          <Stat
            key={q.label}
            label={q.label}
            value={figure(q.n)}
            art={q.art}
            note={q.line}
            href={
              admin || q.href === "/admin/smart-reports" ? q.href : undefined
            }
          />
        ))}
      </StatStrip>

      <StatStrip>
        <Stat
          label="People on the platform"
          art="people"
          value={figure(stats?.users_count)}
          note={
            stats ? `+${figure(stats.new_users_count)} this week` : "This week"
          }
        />
        <Stat
          label="Smart reports"
          art="document"
          value={figure(reports?.total)}
          note={
            reports
              ? `+${figure(reports.in_window.total)} this week`
              : "This week"
          }
        />
        <Stat
          label="Campaigns"
          art="trend"
          value={figure(stats?.campaigns_count)}
          note="On the app"
        />
        <Stat
          label="Posts"
          art="photo"
          value={figure(stats?.posts_count)}
          note="On the app"
        />
      </StatStrip>

      <section className="grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-2">
        <Card title="What became of Smart reports" href="/admin/smart-reports">
          <ReportSplit counts={reports} />
        </Card>
        <Card title="Where they came from" href="/admin/analytics">
          <SourceBars counts={reports} />
        </Card>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-2">
        <Waiting />
        {admin && (
          <Card title="Just joined" href="/admin/users">
            <ul className="divide-y divide-(--line)">
              {item?.recent_users.slice(0, 6).map((u) => (
                <li
                  key={u.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <PersonCell
                    person={toPerson(u)}
                    sub={countryName(u.country_id)}
                  />
                  <span className="text-xs">
                    <When iso={u.created_at} />
                  </span>
                </li>
              ))}
              {item && !item.recent_users.length && (
                <li className="py-4 text-[0.8125rem] text-muted">
                  Nobody new lately
                </li>
              )}
            </ul>
          </Card>
        )}
      </section>

      {role === "Super Admin" && <Countries />}
    </div>
  );
}

/** The reports that have waited longest for a decision. */
function Waiting() {
  const { item, problem } = useOne(loadWaiting, "waiting");
  return (
    <Card title="Waiting longest" href="/admin/smart-reports">
      <ul className="divide-y divide-(--line)">
        {item?.map((r) => (
          <li key={r.id}>
            <Link
              href="/admin/smart-reports"
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <ItemCell
                photo={r.photo}
                icon={SmartReportIcon}
                title={r.project}
                sub={`${r.id} · ${reportPlace(r)}`}
              />
              <span className="text-xs">
                <When iso={r.sentAt} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!item?.length && (
        <p className="py-4 text-[0.8125rem] text-muted">
          {problem ?? (item ? "All caught up" : "Loading…")}
        </p>
      )}
    </Card>
  );
}

function Countries() {
  const { item } = usePeopleStats();
  return (
    <Card
      title="People by country"
      href="/admin/countries"
      linkLabel="Countries"
    >
      <PeopleBars stats={item} most={6} />
    </Card>
  );
}
