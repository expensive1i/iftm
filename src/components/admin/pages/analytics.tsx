"use client";

import { useState } from "react";

import { PeopleBars, ReportSplit, SourceBars } from "@/components/admin/charts";
import { AdminPage, Card, Stat, StatStrip } from "@/components/admin/ui";
import { FilterPill } from "@/components/dashboard/filter-pills";
import { Tabs } from "@/components/dashboard/ui";
import { figure, useDashboard, usePeopleStats } from "@/hooks/use-dashboard";
import { mapOne, useOne } from "@/hooks/use-one";
import { useAdminRole } from "@/lib/admin/me";
import { countries } from "@/lib/analytics/countries";
import { adminGetWhatsappStats, call } from "@/lib/api";

/*
 * Analytics: how the platform is doing. Pick a period, and a country, at
 * the top; the cards that can follow do. The rest say "in all".
 */
const PERIODS = [
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
] as const;
type Period = (typeof PERIODS)[number]["key"];

const loadWhatsapp = async () =>
  mapOne(
    await call(adminGetWhatsappStats(), "We couldn’t load the figures."),
    (d) => d,
  );

export function AnalyticsAdminPage() {
  const { role } = useAdminRole();
  const [period, setPeriod] = useState<Period>("30");
  const [country, setCountry] = useState("");
  const { item, problem } = useDashboard({
    days: Number(period),
    country_id: countries.find((c) => c.name === country)?.id,
  });
  const whatsapp = useOne(loadWhatsapp, "whatsapp");
  const { reports, stats } = item ?? {};
  const place = country || item?.country?.name || "All countries";
  const during = PERIODS.find((p) => p.key === period)?.label ?? "";

  return (
    <AdminPage title="Analytics" description="How the platform is doing.">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs
          label="Period"
          value={period}
          onChange={setPeriod}
          tabs={PERIODS}
        />
        {/* Country admins only ever see their own. */}
        {role !== "Country Admin" && (
          <FilterPill
            quiet
            label="Country"
            allLabel="All countries"
            value={country}
            onChange={setCountry}
            options={countries.map((c) => c.name)}
          />
        )}
      </div>

      {problem && (
        <p
          role="alert"
          className="rounded-[7px] bg-(--card) px-5 py-4 text-sm text-foreground"
        >
          {problem}
        </p>
      )}

      <StatStrip>
        <Stat
          label="New people"
          art="people"
          value={figure(stats?.new_users_count)}
          note={`Last ${during} · ${place}`}
        />
        <Stat
          label="New Smart reports"
          art="report"
          value={figure(reports?.in_window.total)}
          note={`Last ${during}`}
        />
        <Stat
          label="Campaigns"
          art="campaign"
          value={figure(stats?.campaigns_count)}
          note={`In all · ${place}`}
        />
        <Stat
          label="Posts"
          art="chat"
          value={figure(stats?.posts_count)}
          note={`In all · ${place}`}
        />
      </StatStrip>

      <div className="grid gap-3 xl:grid-cols-2">
        <Card title={`Smart reports sent in the last ${during}`}>
          <ReportSplit counts={reports?.in_window} />
        </Card>
        <Card title={`Where they came from in the last ${during}`}>
          <SourceBars counts={reports?.in_window} />
        </Card>
      </div>

      <StatStrip>
        <Stat
          label="Reports by WhatsApp"
          art="report"
          value={figure(whatsapp.item?.reports_total)}
          note="In all"
        />
        <Stat
          label="By WhatsApp this week"
          art="trend"
          value={figure(whatsapp.item?.reports_last_7_days)}
          note="Last 7 days"
        />
        <Stat
          label="WhatsApp chats going on"
          art="chat"
          value={figure(whatsapp.item?.active_conversations)}
          note="People writing a report now"
        />
      </StatStrip>

      {role === "Super Admin" && <Countries />}
    </AdminPage>
  );
}

function Countries() {
  const { item } = usePeopleStats();
  return (
    <Card title="People by country, in all">
      <PeopleBars stats={item} />
    </Card>
  );
}
