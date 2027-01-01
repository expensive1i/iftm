"use client";

import { useRef, useState } from "react";

import { DataTable, type Column } from "@/components/admin/data-table";
import {
  AdminPage,
  Stat,
  StatStrip,
  plural,
  useConfirm,
  useRows,
} from "@/components/admin/ui";
import { Button } from "@/components/dashboard/kit/button";
import { Sheet } from "@/components/dashboard/kit/sheet";
import { useToast } from "@/components/dashboard/toast";
import {
  DocumentIcon,
  DownloadIcon,
  LinkIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import { TODAY, budgetLines, type BudgetLine } from "@/lib/admin/data";
import { countries } from "@/lib/analytics/countries";
import { money, pct } from "@/lib/analytics/format";
import { campaigns } from "@/lib/dashboard/campaigns";

/*
 * Budgets & spending: the public money lines the platform tracks (approved,
 * released, spent), with where each figure came from. Add many at once from
 * a spreadsheet (CSV) with a preview first, link a line to a campaign, or
 * remove a wrong one.
 */
const SECTORS = [
  "Health",
  "Education",
  "Water",
  "Roads",
  "Agriculture",
  "Power",
];
const COLUMNS = [
  "country",
  "place",
  "sector",
  "project",
  "year",
  "approved",
  "released",
  "spent",
  "source",
];

export function BudgetsPage() {
  const { rows, remove, add } = useRows(budgetLines);
  const [importing, setImporting] = useState(false);
  const [toast, show] = useToast();
  const [confirm, ask] = useConfirm();

  const ng = rows.filter((r) => r.currency === "NGN");
  const sum = (k: "approved" | "released" | "spent") =>
    ng.reduce((n, r) => n + r[k], 0);

  const del = (ids: string[]) =>
    ask(
      `Remove ${plural(ids.length, "budget line")}?`,
      () => {
        remove(ids);
        show(`${plural(ids.length, "line")} removed`);
      },
      { body: "Only do this for figures that are wrong.", yes: "Remove" },
    );

  const columns: Column<BudgetLine>[] = [
    {
      key: "project",
      header: "Project",
      sort: (b) => b.project,
      cell: (b) => (
        <span className="block min-w-[11rem]">
          <span className="block font-semibold text-foreground">
            {b.project}
          </span>
          <span className="text-[0.6875rem] text-muted">
            {b.sector} · {b.year}
          </span>
        </span>
      ),
    },
    {
      key: "place",
      header: "Place",
      sort: (b) => `${b.country} ${b.place}`,
      cell: (b) => (
        <span className="whitespace-nowrap">
          {b.place}, {b.country}
        </span>
      ),
    },
    {
      key: "approved",
      header: "Approved",
      className: "text-right",
      sort: (b) => b.approved,
      cell: (b) => (
        <span className="tabular-nums">{money(b.approved, b.currency)}</span>
      ),
    },
    {
      key: "released",
      extra: true,
      header: "Released",
      wide: true,
      className: "text-right",
      sort: (b) => b.released,
      cell: (b) => (
        <span className="tabular-nums">{money(b.released, b.currency)}</span>
      ),
    },
    {
      key: "spent",
      header: "Spent",
      sort: (b) => b.spent / b.approved,
      csv: (b) => b.spent,
      cell: (b) => {
        const p = pct(b.spent, b.approved);
        return (
          <span className="block min-w-[7rem]">
            <span className="flex justify-between gap-2 text-xs tabular-nums">
              <span className="text-foreground">
                {money(b.spent, b.currency)}
              </span>
              <span className="text-muted">{p}%</span>
            </span>
            <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-(--subtle)">
              <span
                className="block h-full rounded-full bg-(--chart-1)"
                style={{ width: `${p}%` }}
              />
            </span>
          </span>
        );
      },
    },
    {
      key: "source",
      extra: true,
      header: "Where it came from",
      wide: true,
      sort: (b) => b.source,
      cell: (b) => (
        <span className="whitespace-nowrap text-foreground/70">{b.source}</span>
      ),
    },
  ];

  return (
    <AdminPage
      title="Budgets & spending"
      description="Public money lines the platform tracks, and where each figure came from."
      action={
        <Button onClick={() => setImporting(true)} block className="sm:w-auto">
          <PlusIcon className="size-4" />
          Add from a file
        </Button>
      }
    >
      <StatStrip>
        <Stat
          label="Approved in Nigeria"
          art="money"
          value={money(sum("approved"), "NGN")}
          note={`${ng.length} lines`}
        />
        <Stat
          label="Released"
          art="money"
          value={money(sum("released"), "NGN")}
          note={`${pct(sum("released"), sum("approved"))}% of approved`}
        />
        <Stat
          label="Spent"
          art="money"
          value={money(sum("spent"), "NGN")}
          note={`${pct(sum("spent"), sum("approved"))}% of approved`}
        />
        <Stat
          label="Lines in all countries"
          art="document"
          value={rows.length}
          note={`${new Set(rows.map((r) => r.country)).size} countries`}
        />
      </StatStrip>

      <DataTable
        rows={rows}
        columns={columns}
        rowId={(b) => b.id}
        fileName={`budgets-${TODAY}`}
        searchPlaceholder="Search by project, place or source"
        searchText={(b) => `${b.project} ${b.place} ${b.country} ${b.source}`}
        filters={[
          {
            key: "country",
            label: "Country",
            options: countries.map((c) => c.name),
            get: (b) => b.country,
          },
          {
            key: "sector",
            label: "Sector",
            options: SECTORS,
            get: (b) => b.sector,
          },
          {
            key: "year",
            label: "Year",
            options: ["2024", "2025", "2026"],
            get: (b) => String(b.year),
          },
        ]}
        rowMenu={(b) => [
          {
            label: "Link to a campaign",
            icon: LinkIcon,
            onSelect: () => show(`Linked to “${campaigns[0].title}”`),
          },
          {
            label: "Remove (wrong figure)",
            icon: TrashIcon,
            danger: true,
            divide: true,
            onSelect: () => del([b.id]),
          },
        ]}
        bulk={[{ label: "Remove", icon: TrashIcon, danger: true, run: del }]}
      />

      <ImportSheet
        open={importing}
        onClose={() => setImporting(false)}
        onImport={(lines) => {
          lines.forEach(add);
          setImporting(false);
          show(`${plural(lines.length, "line")} added`);
        }}
      />
      {toast}
      {confirm}
    </AdminPage>
  );
}

/** Read a simple CSV (with a header row) into rows of text. */
function readCsv(text: string) {
  const [head, ...lines] = text.trim().split(/\r?\n/);
  const keys = head.split(",").map((k) => k.trim().toLowerCase());
  return lines.map((l) => {
    const cells = l.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    return Object.fromEntries(keys.map((k, i) => [k, cells[i] ?? ""]));
  });
}

/**
 * Add budget lines from a spreadsheet: pick a CSV, see the first rows and
 * any problems, then add them. A sample file shows the columns to use.
 */
function ImportSheet({
  open,
  onClose,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  onImport: (lines: BudgetLine[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [parsed, setParsed] = useState<Record<string, string>[]>([]);

  const valid = parsed.filter((r) => r.project && Number(r.approved) > 0);
  const bad = parsed.length - valid.length;

  const sample = () => {
    const csv = `${COLUMNS.join(",")}\nNigeria,Kaduna,Water,Solar boreholes in Chikun,2026,450000000,300000000,120000000,State budget 2026.pdf`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "budget-lines-sample.csv";
    a.click();
  };

  const reset = () => {
    setName("");
    setParsed([]);
  };

  return (
    <Sheet
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      label="Add budget lines from a file"
      className="h-[90dvh] sm:h-auto sm:w-[40rem]"
    >
      <div className="border-b border-(--line) px-5 py-4">
        <h2 className="text-base font-semibold text-foreground">
          Add budget lines from a file
        </h2>
        <p className="mt-0.5 text-xs text-muted">
          A CSV saved from Excel or Google Sheets.
        </p>
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setName(f.name);
            setParsed(readCsv(await f.text()));
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-[7px] border-2 border-dashed border-(--field-line) px-4 py-8 text-center hover:border-foreground/30"
        >
          <DocumentIcon className="size-7 text-muted" />
          <span className="text-sm font-semibold text-foreground">
            {name || "Pick a CSV file"}
          </span>
          <span className="text-xs text-muted">
            Columns: {COLUMNS.join(", ")}
          </span>
        </button>
        <button
          type="button"
          onClick={sample}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-foreground/70 hover:text-foreground"
        >
          <DownloadIcon className="size-4" />
          Download a sample file
        </button>

        {parsed.length > 0 && (
          <>
            <p className="text-[0.8125rem] text-foreground">
              <span className="font-semibold">
                {plural(valid.length, "line")}
              </span>{" "}
              ready to add
              {bad > 0 && (
                <span className="text-primary">
                  {" "}
                  · {bad} without a project or amount (skipped)
                </span>
              )}
            </p>
            <div className="overflow-x-auto rounded-[7px] border border-(--line)">
              <table className="w-full text-left text-xs">
                <thead className="bg-(--hover) text-muted">
                  <tr>
                    <th className="px-3 py-2">No.</th>
                    {["project", "place", "year", "approved"].map((k) => (
                      <th key={k} className="px-3 py-2 capitalize">
                        {k}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsed.slice(0, 6).map((r, i) => (
                    <tr key={i} className="border-t border-(--line)">
                      <td className="px-3 py-2 text-muted">{i + 1}</td>
                      <td className="px-3 py-2">{r.project || "—"}</td>
                      <td className="px-3 py-2">{r.place}</td>
                      <td className="px-3 py-2">{r.year}</td>
                      <td className="px-3 py-2 tabular-nums">{r.approved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
      <div className="flex justify-end gap-2 border-t border-(--line) px-5 py-3">
        <Button
          variant="ghost"
          onClick={() => {
            reset();
            onClose();
          }}
        >
          Cancel
        </Button>
        <Button
          disabled={!valid.length}
          onClick={() => {
            onImport(
              valid.map((r, i) => {
                const c =
                  countries.find((x) => x.name === r.country) ?? countries[0];
                return {
                  id: `imp-${name}-${i}`,
                  country: c.name,
                  currency: c.currency,
                  place: r.place,
                  sector: r.sector,
                  project: r.project,
                  year: Number(r.year) || 2026,
                  approved: Number(r.approved) || 0,
                  released: Number(r.released) || 0,
                  spent: Number(r.spent) || 0,
                  source: r.source || name,
                };
              }),
            );
            reset();
          }}
        >
          Add {valid.length || ""} lines
        </Button>
      </div>
    </Sheet>
  );
}
