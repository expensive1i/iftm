"use client";

import { useMemo, useState, type ReactNode } from "react";

import { ActionMenu, type MenuItem } from "@/components/dashboard/action-menu";
import { FilterPill, FilterPills } from "@/components/dashboard/filter-pills";
import { Button } from "@/components/dashboard/kit/button";
import { Checkbox } from "@/components/dashboard/kit/checkbox";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  DownloadIcon,
  RowsIcon,
  SearchIcon,
  TilesIcon,
  type IconComponent,
} from "@/components/icons";
import type { LiveTable } from "@/hooks/use-live-table";
import { cn } from "@/lib/utils";

/*
 * The admin's one table, used by every list (users, reports, campaigns…).
 * Give it `live` (rows from the API, see use-live-table) or `rows` (a short
 * list that's all here already), and columns; it brings the rest:
 *   - a row number on every row, counted across pages
 *   - tick boxes, and a dark bar at the bottom for actions on the ticked rows
 *   - sorting by clicking a column's name (again to flip, a third time to
 *     clear); only with `rows`, as the API has its own order
 *   - search on its own row; under it the quick views (as a pill with
 *     counts), the filter pills, rows to show and Export
 *   - pages, and how many rows to show (picked at the top)
 *   - "Download" of what's showing, as a spreadsheet (CSV)
 *   - a "⋯" menu per row, and a click on a row to open it
 */

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the column sortable by this value. */
  sort?: (row: T) => string | number;
  /** The value in the downloaded file (defaults to the sort value). */
  csv?: (row: T) => string | number;
  /** Width and alignment, e.g. "w-32 text-right". */
  className?: string;
  /** Hide below 1280px wide, so smaller laptops see the key columns only. */
  wide?: boolean;
  /** Left out of the table (to keep it calm) but kept in the download. */
  extra?: boolean;
};

export type TableFilter<T> = {
  key: string;
  label: string;
  options: readonly string[];
  /** The row's value. Not needed with `live`: the API does the picking. */
  get?: (row: T) => string;
};

export type TableTab<T> = {
  key: string;
  label: string;
  /** Not needed with `live`. */
  match?: (row: T) => boolean;
};

export type BulkAction = {
  label: string;
  icon?: IconComponent;
  danger?: boolean;
  run: (ids: string[]) => void;
};

const PAGE_SIZES = [10, 25, 50, 100] as const;
const NO_ROWS: never[] = [];

export function DataTable<T>({
  live,
  rows = NO_ROWS,
  columns,
  rowId,
  searchText,
  searchPlaceholder = "Search",
  searchable = true,
  filters: given = [],
  tabs,
  bulk = [],
  rowMenu,
  onOpen,
  fileName,
  exportable = true,
  filterValues,
  onFilterChange,
  empty = "Nothing here yet",
  card,
  cardFlow = "grid",
  startInGrid = false,
  smallCards = false,
}: {
  live?: LiveTable<T>;
  rows?: readonly T[];
  columns: Column<T>[];
  rowId: (row: T) => string;
  /** The words a search looks through for one row. */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  /** Off where the API can't search. */
  searchable?: boolean;
  filters?: TableFilter<T>[];
  /** Quick views above the table ("All", "Waiting"…), each with a count. */
  tabs?: TableTab<T>[];
  bulk?: BulkAction[];
  rowMenu?: (row: T) => MenuItem[];
  onOpen?: (row: T) => void;
  /** The downloaded file's name, without ".csv". */
  fileName: string;
  /** Show the Export button. */
  exportable?: boolean;
  /** Hold the filters in the page instead (key → picked value). */
  filterValues?: Record<string, string>;
  onFilterChange?: (next: Record<string, string>) => void;
  empty?: string;
  /**
   * Draws one row as a card. When given, a Table / Grid switch shows next
   * to the rows pill, and Grid lays the page out as cards (e.g. posts as
   * they look in the feed). Search, filters and pages work the same.
   */
  card?: (row: T) => ReactNode;
  /**
   * "grid": even rows, read left to right (cards of the same height).
   * "feed": columns where each card keeps its own height, like the feed.
   */
  cardFlow?: "grid" | "feed";
  /** Open in the grid view (e.g. photos, which read better as pictures). */
  startInGrid?: boolean;
  /** More, smaller cards per row (e.g. a photo library). */
  smallCards?: boolean;
}) {
  const [ownQ, setOwnQ] = useState("");
  // Filters can be held by the page (e.g. a side card that filters too).
  const [ownPicked, setOwnPicked] = useState<Record<string, string>>({});
  const [ownTab, setOwnTab] = useState(tabs?.[0]?.key ?? "");
  const [ownSize, setOwnSize] = useState<number>(PAGE_SIZES[0]);
  const [ownPage, setPage] = useState(0);
  const [sort, setSort] = useState<{ key: string; up: boolean } | null>(null);
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [grid, setGrid] = useState(startInGrid);
  const [exporting, setExporting] = useState(false);
  const [note, setNote] = useState("");

  const q = live?.q ?? ownQ;
  const picked = live?.picked ?? filterValues ?? ownPicked;
  const tab = live?.tab ?? ownTab;
  const size = live?.size ?? ownSize;
  const page = live?.page ?? ownPage;
  const filters: TableFilter<T>[] = live ? [...given, ...live.places] : given;

  /** Anything but the page: back to page 1, and nothing stays ticked that
      you may no longer see. */
  const change = (next: {
    q?: string;
    tab?: string;
    picked?: Record<string, string>;
    size?: number;
  }) => {
    setTicked(new Set());
    setNote("");
    if (live) return live.set(next);
    if (next.q !== undefined) setOwnQ(next.q);
    if (next.tab !== undefined) setOwnTab(next.tab);
    if (next.size !== undefined) setOwnSize(next.size);
    if (next.picked) (onFilterChange ?? setOwnPicked)(next.picked);
    setPage(0);
  };

  // Search, the tab and the filters, before sorting.
  const matched = useMemo(() => {
    const term = q.trim().toLowerCase();
    const inTab = tabs?.find((t) => t.key === tab);
    return rows.filter(
      (r) =>
        (!inTab?.match || inTab.match(r)) &&
        (!term || searchText?.(r).toLowerCase().includes(term)) &&
        given.every(
          (f) => !picked[f.key] || !f.get || f.get(r) === picked[f.key],
        ),
    );
  }, [rows, q, tab, tabs, picked, given, searchText]);

  const shown = useMemo(() => {
    const col = sort && columns.find((c) => c.key === sort.key);
    if (!col?.sort) return matched;
    const val = col.sort;
    return [...matched].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      const d =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y));
      return sort!.up ? d : -d;
    });
  }, [matched, sort, columns]);

  const total = live?.total ?? shown.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const at = live ? page : Math.min(page, pages - 1);
  const first = at * size;
  const slice = live?.rows ?? shown.slice(first, first + size);

  const allOnPage =
    slice.length > 0 && slice.every((r) => ticked.has(rowId(r)));
  const someOnPage = slice.some((r) => ticked.has(rowId(r)));
  const tick = (id: string, on: boolean) =>
    setTicked((s) => {
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });
  const tickPage = (on: boolean) =>
    setTicked((s) => {
      const n = new Set(s);
      slice.forEach((r) => (on ? n.add(rowId(r)) : n.delete(rowId(r))));
      return n;
    });

  const sortBy = (key: string) =>
    setSort((s) =>
      !s || s.key !== key
        ? { key, up: true }
        : s.up
          ? { key, up: false }
          : null,
    );

  const download = async () => {
    let rows = shown;
    setNote("");
    if (live) {
      setExporting(true);
      const r = await live.all();
      setExporting(false);
      if (!r.ok) return setNote(r.message);
      rows = r.body.rows;
      if (rows.length < r.body.total)
        setNote(
          `The file has the first ${rows.length.toLocaleString("en")} of ${r.body.total.toLocaleString("en")}. Use the filters to get the rest.`,
        );
    }
    const cols = columns.filter((c) => c.csv || c.sort);
    // Words people typed can start with "=" or "@", which a spreadsheet
    // would run as a formula; a leading ' keeps them as plain words.
    const cell = (v: string | number) => {
      const text =
        typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v);
      return `"${text.replace(/"/g, '""')}"`;
    };
    const lines = [
      ["No.", ...cols.map((c) => c.header)].map(cell).join(","),
      ...rows.map((r, i) =>
        [i + 1, ...cols.map((c) => (c.csv ?? c.sort)!(r))].map(cell).join(","),
      ),
    ];
    const url = URL.createObjectURL(
      // The mark at the start tells Excel it's UTF-8, so ₦ and accents show.
      new Blob(["\uFEFF" + lines.join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visible = columns.filter((c) => !c.extra);
  const viewName = (t: TableTab<T>) =>
    t.match ? `${t.label} · ${rows.filter(t.match).length}` : t.label;
  const activeFilters = Object.values(picked).filter(Boolean).length;
  const hasBulk = bulk.length > 0;

  return (
    <div>
      <div className="overflow-hidden rounded-[7px] bg-(--card)">
        {searchable && (
          <div className="px-4 pt-3">
            <label className="relative block">
              <span className="sr-only">Search</span>
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={q}
                onChange={(e) => change({ q: e.target.value })}
                placeholder={searchPlaceholder}
                className="h-10 w-full rounded-md border border-(--field-line) bg-(--card) pr-3 pl-10 text-[0.8125rem] text-foreground outline-none placeholder:text-muted hover:border-foreground/25 focus:border-foreground/45"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 border-b border-(--line) px-4 py-3">
          {tabs && (
            // The quick views as one pill, like the filters: "New · 7".
            <FilterPill
              quiet
              label={viewName(tabs[0])}
              allLabel={viewName(tabs[0])}
              value={
                tab === tabs[0].key
                  ? ""
                  : viewName(tabs.find((t) => t.key === tab)!)
              }
              options={tabs.slice(1).map(viewName)}
              onChange={(v) =>
                change({
                  tab: tabs.find((t) => viewName(t) === v)?.key ?? tabs[0].key,
                })
              }
            />
          )}
          {filters.length > 0 && (
            <FilterPills
              active={activeFilters}
              onClear={() => change({ picked: {} })}
            >
              {filters.map((f) => (
                <FilterPill
                  key={f.key}
                  quiet
                  label={f.label}
                  value={picked[f.key] ?? ""}
                  options={f.options}
                  onChange={(v) =>
                    change({ picked: { ...picked, [f.key]: v } })
                  }
                />
              ))}
            </FilterPills>
          )}
          <div className="ml-auto flex items-center gap-2">
            {card && <ViewSwitch grid={grid} onChange={setGrid} />}
            <PageSize value={size} onChange={(s) => change({ size: s })} />
            {exportable && (
              <button
                type="button"
                onClick={() => void download()}
                disabled={total === 0 || exporting}
                title="Download everything that matches as a spreadsheet"
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-(--field-line) bg-(--card) px-3.5 text-[0.8125rem] font-medium text-foreground/80 hover:border-foreground/25 hover:text-foreground disabled:cursor-default disabled:opacity-40"
              >
                <DownloadIcon className="size-4" />
                {exporting ? "Getting it…" : "Export"}
              </button>
            )}
          </div>
        </div>
        {note && (
          <p
            role="status"
            className="border-b border-(--line) px-5 py-2.5 text-xs text-foreground/75"
          >
            {note}
          </p>
        )}
        <div
          aria-busy={live?.loading}
          className={cn(
            "transition-opacity",
            live?.loading && slice.length > 0 && "opacity-50",
          )}
        >
          {card && grid ? (
            <ul
              className={cn(
                "gap-4 p-4",
                cardFlow === "feed"
                  ? "sm:columns-2 xl:columns-3 [&>li]:mb-4"
                  : smallCards
                    ? "grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
                    : "grid sm:grid-cols-2 xl:grid-cols-3",
              )}
            >
              {slice.map((r) => {
                const id = rowId(r);
                const on = ticked.has(id);
                return (
                  <li
                    key={id}
                    onClick={onOpen ? () => onOpen(r) : undefined}
                    className={cn(
                      "group/card relative flex min-w-0 break-inside-avoid flex-col overflow-hidden rounded-[10px] border bg-(--card) transition-[border-color,box-shadow]",
                      on ? "border-foreground/40" : "border-(--line)",
                      onOpen &&
                        "cursor-pointer [&:hover]:border-foreground/25 [&:hover]:shadow-[0_6px_24px_rgb(0_0_0/0.06)] [&:hover_.row-title]:underline [&:hover_.row-title]:decoration-foreground/50 [&:hover_.row-title]:underline-offset-4",
                    )}
                  >
                    {card(r)}
                    {(hasBulk || rowMenu) && (
                      <div
                        className="absolute top-3 right-3 flex items-center gap-0.5 rounded-[7px] bg-(--card) p-0.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {hasBulk ? (
                          <span className="grid size-8 place-items-center">
                            <Checkbox
                              checked={on}
                              onChange={(v) => tick(id, v)}
                              label="Pick this one"
                            />
                          </span>
                        ) : null}
                        {rowMenu && (
                          <span>
                            <ActionMenu items={rowMenu(r)} />
                          </span>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="[scrollbar-width:thin] overflow-x-auto">
              <table className="w-full border-collapse text-left text-[0.8125rem]">
                <thead>
                  <tr className="border-b border-(--line) text-[0.6875rem] font-semibold tracking-wide text-muted uppercase">
                    {hasBulk && (
                      <th className="w-10 py-3.5 pl-5">
                        <Checkbox
                          checked={allOnPage}
                          mixed={someOnPage && !allOnPage}
                          onChange={tickPage}
                          label="Pick every row on this page"
                        />
                      </th>
                    )}
                    <th
                      className={cn(
                        "w-12 py-3.5 text-right tabular-nums",
                        hasBulk ? "pr-3 pl-1" : "pr-3 pl-5",
                      )}
                    >
                      No.
                    </th>
                    {visible.map((c) => (
                      <th
                        key={c.key}
                        aria-sort={
                          sort?.key === c.key
                            ? sort.up
                              ? "ascending"
                              : "descending"
                            : undefined
                        }
                        className={cn(
                          "px-4 py-3.5 whitespace-nowrap",
                          c.wide && "hidden xl:table-cell",
                          c.className,
                        )}
                      >
                        {c.sort && !live ? (
                          <button
                            type="button"
                            onClick={() => sortBy(c.key)}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 uppercase hover:text-foreground",
                              sort?.key === c.key && "text-foreground",
                            )}
                          >
                            {c.header}
                            <ChevronDownIcon
                              className={cn(
                                "size-3 transition-transform",
                                sort?.key !== c.key && "opacity-30",
                                sort?.key === c.key && sort.up && "rotate-180",
                              )}
                            />
                          </button>
                        ) : (
                          c.header
                        )}
                      </th>
                    ))}
                    {rowMenu && (
                      <th className="w-12 pr-3" aria-label="Actions" />
                    )}
                  </tr>
                </thead>
                <tbody>
                  {slice.map((r, i) => {
                    const id = rowId(r);
                    const on = ticked.has(id);
                    return (
                      <tr
                        key={id}
                        onClick={onOpen ? () => onOpen(r) : undefined}
                        className={cn(
                          "group/row border-b border-(--line) transition-colors last:border-0",
                          onOpen && "cursor-pointer",
                          on
                            ? "bg-(--unread)"
                            : onOpen
                              ? "[&:hover]:bg-foreground/[0.07]"
                              : "hover:bg-(--hover)",
                        )}
                      >
                        {hasBulk && (
                          <td className="py-4 pl-5">
                            <Checkbox
                              checked={on}
                              onChange={(v) => tick(id, v)}
                              label={`Pick row ${first + i + 1}`}
                            />
                          </td>
                        )}
                        <td
                          className={cn(
                            "py-4 text-right text-xs text-muted tabular-nums",
                            hasBulk ? "pr-3 pl-1" : "pr-3 pl-5",
                          )}
                        >
                          {first + i + 1}
                        </td>
                        {visible.map((c, ci) => (
                          <td
                            key={c.key}
                            className={cn(
                              "px-4 py-4 align-middle",
                              c.wide && "hidden xl:table-cell",
                              // Rows that open: the main text underlines on
                              // hover, so it reads as something to click.
                              onOpen &&
                                ci === 0 &&
                                "[tr:hover_&_:is(.row-title,.font-semibold:not(.rounded-full))]:underline [tr:hover_&_:is(.row-title,.font-semibold:not(.rounded-full))]:decoration-foreground/50 [tr:hover_&_:is(.row-title,.font-semibold:not(.rounded-full))]:underline-offset-4",
                              c.className,
                            )}
                          >
                            {c.cell(r)}
                          </td>
                        ))}
                        {rowMenu && (
                          <td
                            className="pr-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ActionMenu items={rowMenu(r)} />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {slice.length === 0 &&
          (live?.loading ? (
            <Waiting />
          ) : live?.problem ? (
            <Problem text={live.problem} onRetry={live.reload} />
          ) : (
            <Empty
              searching={!!(q || activeFilters)}
              text={empty}
              onClear={() => change({ q: "", picked: {} })}
            />
          ))}

        <Pager
          from={slice.length ? first + 1 : 0}
          to={slice.length ? first + slice.length : 0}
          total={total}
          page={at}
          pages={pages}
          onPage={(p) => {
            if (!live) return setPage(p);
            // Actions only reach rows on this page.
            setTicked(new Set());
            live.set({ page: p });
          }}
        />
      </div>

      {hasBulk && ticked.size > 0 && (
        <div className="ftm-pop fixed inset-x-0 bottom-20 z-50 flex justify-center px-3 lg:bottom-6">
          <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-[10px] bg-[#1c1c1f] py-1.5 pr-1.5 pl-4 text-[0.8125rem] text-white shadow-[0_16px_40px_rgb(0_0_0/0.3)]">
            <span className="pr-2 font-semibold whitespace-nowrap">
              {ticked.size} picked
            </span>
            {bulk.map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => {
                  b.run([...ticked]);
                  setTicked(new Set());
                }}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] px-3 font-medium whitespace-nowrap hover:bg-white/10",
                  b.danger && "text-[#ff8a8f]",
                )}
              >
                {b.icon && <b.icon className="size-4" />}
                {b.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTicked(new Set())}
              aria-label="Clear picked rows"
              className="ml-1 grid size-8 cursor-pointer place-items-center rounded-[7px] text-white/70 hover:bg-white/10 hover:text-white"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Table or Grid: two small icon buttons side by side. */
function ViewSwitch({
  grid,
  onChange,
}: {
  grid: boolean;
  onChange: (grid: boolean) => void;
}) {
  const btn = (on: boolean) =>
    cn(
      "grid size-7 cursor-pointer place-items-center rounded-full transition-colors",
      on
        ? "bg-foreground text-(--card)"
        : "text-foreground/60 hover:text-foreground",
    );
  return (
    <div
      role="group"
      aria-label="View"
      className="flex h-9 items-center gap-0.5 rounded-full border border-(--field-line) bg-(--card) p-1"
    >
      <button
        type="button"
        aria-pressed={!grid}
        aria-label="Table view"
        title="Table"
        onClick={() => onChange(false)}
        className={btn(!grid)}
      >
        <RowsIcon className="size-4" />
      </button>
      <button
        type="button"
        aria-pressed={grid}
        aria-label="Grid view"
        title="Grid"
        onClick={() => onChange(true)}
        className={btn(grid)}
      >
        <TilesIcon className="size-4" />
      </button>
    </div>
  );
}

/** Grey bars where the rows will be, while the first ones load. */
function Waiting() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse px-5">
      {[70, 45, 60, 52, 66].map((w) => (
        <div
          key={w}
          className="flex items-center gap-3 border-b border-(--line) py-4 last:border-0"
        >
          <span className="size-10 shrink-0 rounded-[7px] bg-(--subtle)" />
          <span
            className="h-2.5 rounded-full bg-(--subtle)"
            style={{ width: `${w}%` }}
          />
        </div>
      ))}
    </div>
  );
}

/** The list couldn't be read: why, and a way to try again. */
function Problem({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center px-6 py-16 text-center"
    >
      <p className="text-base font-semibold text-foreground">{text}</p>
      <Button variant="outline" size="md" className="mt-4" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

/**
 * When a list has nothing to show: a little drawing of an empty list with
 * a magnifier (or a tick, when there's simply nothing yet), a line on why,
 * and, after a search, a way back.
 */
function Empty({
  searching,
  text,
  onClear,
}: {
  searching: boolean;
  text: string;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div aria-hidden className="relative mb-6">
        <div className="w-52 -rotate-3 rounded-[10px] border border-(--line) bg-(--card) p-3 shadow-[0_10px_30px_rgb(0_0_0/0.06)]">
          {[0.9, 0.65, 0.8].map((w, i) => (
            <div key={i} className="flex items-center gap-2.5 py-1.5">
              <span className="size-6 shrink-0 rounded-full bg-(--subtle)" />
              <span
                className="h-2 rounded-full bg-(--subtle)"
                style={{ width: `${w * 100}%` }}
              />
            </div>
          ))}
        </div>
        <span className="absolute -right-4 -bottom-4 grid size-12 place-items-center rounded-full border-4 border-(--card) bg-foreground text-(--card)">
          {searching ? (
            <SearchIcon className="size-5" />
          ) : (
            <CheckIcon className="size-5" />
          )}
        </span>
      </div>
      <p className="text-base font-semibold text-foreground">
        {searching ? "Nothing matches that" : text}
      </p>
      <p className="mt-1 max-w-xs text-[0.8125rem] text-muted">
        {searching
          ? "Try other words, or take off a filter or two."
          : "When something comes in, it will show up here."}
      </p>
      {searching && (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 h-9 cursor-pointer rounded-full border border-(--field-line) px-4 text-[0.8125rem] font-semibold text-foreground hover:border-foreground/30"
        >
          Clear search and filters
        </button>
      )}
    </div>
  );
}

/** How many rows to show, as a pill like the filters ("10 rows ⌄"). */
function PageSize({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  const name = (n: number) => `${n} rows`;
  return (
    <FilterPill
      quiet
      label={name(PAGE_SIZES[0])}
      allLabel={name(PAGE_SIZES[0])}
      value={value === PAGE_SIZES[0] ? "" : name(value)}
      options={PAGE_SIZES.slice(1).map(name)}
      onChange={(v) => onChange(v ? parseInt(v, 10) : PAGE_SIZES[0])}
    />
  );
}

/** "1–10 of 64" and the page buttons. */
function Pager({
  from,
  to,
  total,
  page,
  pages,
  onPage,
}: {
  from: number;
  to: number;
  total: number;
  page: number;
  pages: number;
  onPage: (p: number) => void;
}) {
  // First, last, and the pages either side of this one; gaps become "…".
  const nums = Array.from({ length: pages }, (_, i) => i).filter(
    (i) => i === 0 || i === pages - 1 || Math.abs(i - page) <= 1,
  );
  const btn =
    "grid h-8 min-w-8 cursor-pointer place-items-center rounded-[7px] px-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--line) px-5 py-3 text-xs text-muted">
      <span className="tabular-nums">
        {from.toLocaleString("en")}–{to.toLocaleString("en")} of{" "}
        {total.toLocaleString("en")}
      </span>
      <nav aria-label="Pages" className="flex items-center gap-0.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page === 0}
          onClick={() => onPage(page - 1)}
          className={cn(btn, "hover:bg-(--hover)")}
        >
          <ChevronRightIcon className="size-4 rotate-180" />
        </button>
        {nums.map((n, k) => (
          <span key={n} className="flex items-center">
            {k > 0 && n - nums[k - 1] > 1 && <span className="px-1">…</span>}
            <button
              type="button"
              aria-current={n === page ? "page" : undefined}
              onClick={() => onPage(n)}
              className={cn(
                btn,
                n === page
                  ? "bg-foreground font-semibold text-(--card)"
                  : "text-foreground/70 hover:bg-(--hover)",
              )}
            >
              {n + 1}
            </button>
          </span>
        ))}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pages - 1}
          onClick={() => onPage(page + 1)}
          className={cn(btn, "hover:bg-(--hover)")}
        >
          <ChevronRightIcon className="size-4" />
        </button>
      </nav>
    </div>
  );
}
