"use client";

import { Flag } from "@/components/admin/charts";
import { DataTable, type Column } from "@/components/admin/data-table";
import { AdminPage, Stat, StatStrip } from "@/components/admin/ui";
import { figure, usePeopleStats } from "@/hooks/use-dashboard";
import { countries, type Country } from "@/lib/analytics/countries";
import { count } from "@/lib/analytics/format";

/*
 * Countries: where the network works, and how many people each has. The
 * list itself is kept in the app's code (lib/analytics/countries).
 */
type Row = Country & { people?: number };

const columns: Column<Row>[] = [
  {
    key: "name",
    header: "Country",
    sort: (c) => c.name,
    cell: (c) => (
      <span className="flex items-center gap-3">
        <Flag iso2={c.iso2} />
        <span className="font-semibold text-foreground">{c.name}</span>
      </span>
    ),
  },
  {
    key: "capital",
    header: "Capital",
    wide: true,
    sort: (c) => c.capital,
    cell: (c) => c.capital,
  },
  {
    key: "currency",
    header: "Currency",
    sort: (c) => c.currency,
    cell: (c) => c.currency,
  },
  {
    key: "people",
    header: "People",
    className: "text-right",
    sort: (c) => c.people ?? 0,
    cell: (c) => (
      <span className="tabular-nums">
        {c.people === undefined ? "—" : count(c.people)}
      </span>
    ),
  },
];

export function CountriesPage() {
  const { item } = usePeopleStats();
  const rows: Row[] = countries.map((c) => ({
    ...c,
    people:
      item &&
      (item.countries.find((x) => x.country_id === c.id)?.users_count ?? 0),
  }));

  return (
    <AdminPage title="Countries" description="Where the network works.">
      <StatStrip>
        <Stat
          label="Countries"
          art="trend"
          value={countries.length}
          note="Where we're active"
        />
        <Stat
          label="People"
          art="people"
          value={figure(item?.total_users)}
          note="In every country"
        />
        <Stat
          label="Country admins"
          art="badge"
          value={figure(item?.total_country_admins)}
          note="Look after one country each"
        />
      </StatStrip>
      <DataTable
        rows={rows}
        columns={columns}
        rowId={(c) => String(c.id)}
        fileName="countries"
        searchPlaceholder="Search countries"
        searchText={(c) => `${c.name} ${c.capital} ${c.currency}`}
      />
    </AdminPage>
  );
}
