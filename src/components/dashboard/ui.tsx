"use client";

import * as Select from "@radix-ui/react-select";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ChevronDownIcon, FilterIcon, SearchIcon } from "@/components/icons";
import type { CampaignStatus } from "@/lib/dashboard/campaigns";
import { cn } from "@/lib/utils";

/*
 * Shared building blocks for the dashboard pages, in the same clean look as
 * the feed: white panels with no borders on the soft grey page, 5px
 * corners, brand red only for what's active.
 */

/** The page layout: the main column and a right-hand column. */
export function PageGrid({
  children,
  aside,
  asideOnPhones = true,
  top,
}: {
  children: ReactNode;
  aside?: ReactNode;
  /** Show the side column (below the page) on phones and tablets too. */
  asideOnPhones?: boolean;
  /** A full-width row above both columns (page header, search, filters),
      so the side column starts level with the content. */
  top?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1fr)] gap-3 px-3 pt-5 pb-6",
        aside && "lg:grid-cols-[minmax(0,1fr)_20rem]",
      )}
    >
      {top && <div className="min-w-0 space-y-3 lg:col-span-full">{top}</div>}
      <div className="min-w-0 space-y-3">{children}</div>
      {aside && (
        <aside className={cn(!asideOnPhones && "hidden lg:block")}>
          <div className="space-y-3 lg:sticky lg:top-19">{aside}</div>
        </aside>
      )}
    </div>
  );
}

/** A plain white panel. */
export function Panel({
  children,
  className,
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
}) {
  return (
    <Tag className={cn("rounded-[7px] bg-(--card) p-6", className)}>
      {children}
    </Tag>
  );
}

/**
 * The page header, on the soft grey page: the page name (at the size the
 * top bar used), one line about the page, an optional small summary (e.g.
 * counts), and an action on the right. The top bar doesn't repeat it.
 */
export function PageIntro({
  title,
  description,
  meta,
  action,
}: {
  title: string;
  description?: string;
  meta?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-(--line) pb-3">
      <div className="min-w-0">
        <h1 className="text-base font-semibold text-foreground">{title}</h1>
        {description && <p className="text-xs text-muted">{description}</p>}
        {meta && (
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] text-muted">
            {meta}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** A slim row of filters straight on the page (no panel). */
export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

/** The filters in use, as small chips you can remove, and "Clear all". */
export function ActiveFilters({
  items,
  onClearAll,
}: {
  items: { label: string; onClear: () => void }[];
  onClearAll: () => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="-mt-2 flex flex-wrap items-center gap-2">
      {items.map((f) => (
        <button
          key={f.label}
          type="button"
          onClick={f.onClear}
          aria-label={`Remove filter: ${f.label}`}
          className="inline-flex h-7 items-center gap-1.5 rounded-full bg-(--tint) pr-2 pl-3 text-xs font-semibold text-primary transition-colors hover:bg-(--tint-strong)"
        >
          {f.label}
          <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
            <path
              d="m5 5 6 6M11 5l-6 6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      ))}
      {items.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="px-1 text-xs font-semibold text-muted hover:text-foreground"
        >
          Clear all
        </button>
      )}
    </div>
  );
}

/** A count for a PageIntro summary: the number bold, then the words. */
export function Stat({
  n,
  label,
  dot,
}: {
  n: number;
  label: string;
  dot?: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {dot && <span className={cn("size-1.5 rounded-full", dot)} />}
      <span className="font-semibold text-foreground">{n}</span> {label}
    </span>
  );
}

/** Tabs as soft tinted pills, like the header: the current one in red. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: readonly { key: T; label: string; count?: number }[];
  value: T;
  onChange: (key: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1">
      {tabs.map((t) => {
        const on = t.key === value;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.key)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-[7px] px-3.5 text-sm transition-colors",
              on
                ? "bg-(--tint) font-semibold text-primary"
                : "text-foreground/65 hover:bg-(--hover) hover:text-foreground",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={cn(
                  "text-xs",
                  on ? "text-primary/70" : "text-foreground/40",
                )}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** A white search box with a fine outline. */
export function SearchBox({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
  /** Kept for older call sites; fields are now always white with a border. */
  filled?: boolean;
}) {
  return (
    <label className={cn("relative block", className)}>
      <span className="sr-only">{placeholder}</span>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-foreground/45" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "h-10 w-full rounded-[7px] pr-4 pl-9 text-[0.8125rem] outline-none placeholder:text-muted focus:shadow-[0_0_0_1.5px_var(--primary)]",
          "border border-(--field-line) bg-(--card)",
        )}
      />
    </label>
  );
}

/** A compact dropdown filter (Radix Select): "All" clears it. */
export function FilterSelect({
  label,
  allLabel,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  /** The "no filter" choice; defaults to "All <label>". Shown in the box
      when it's given, else the label is. */
  allLabel?: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  className?: string;
  /** Kept for older call sites; fields are now always white with a border. */
  filled?: boolean;
}) {
  return (
    <Select.Root
      value={value || "__all"}
      onValueChange={(v) => onChange(v === "__all" ? "" : v)}
    >
      <Select.Trigger
        aria-label={label}
        className={cn(
          "inline-flex h-10 min-w-0 items-center justify-between gap-2 rounded-[7px] pr-3 pl-3.5 text-left text-[0.8125rem] outline-none focus-visible:shadow-[0_0_0_1.5px_var(--primary)] data-[state=open]:shadow-[0_0_0_1.5px_var(--primary)]",
          "border border-(--field-line) bg-(--card)",
          value ? "text-foreground" : "text-muted",
          className,
        )}
      >
        <span className="truncate">
          <Select.Value>{value || allLabel || label}</Select.Value>
        </span>
        <Select.Icon>
          <ChevronDownIcon className="size-4 shrink-0 text-muted" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          className="z-[70] max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[7px] bg-(--card) shadow-[0_12px_32px_rgb(0_0_0/0.12)] ring-1 ring-foreground/8"
        >
          <Select.Viewport className="p-1">
            {["__all", ...options].map((o) => (
              <Select.Item
                key={o}
                value={o}
                className="flex h-9 cursor-pointer items-center rounded-[4px] px-3 text-sm text-foreground outline-none select-none data-[highlighted]:bg-(--hover) data-[state=checked]:font-semibold data-[state=checked]:text-primary"
              >
                <Select.ItemText>
                  {o === "__all"
                    ? (allLabel ?? `All ${label.toLowerCase()}`)
                    : o}
                </Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

const STATUS_TONE: Record<CampaignStatus, string> = {
  Ongoing: "bg-amber-100 text-amber-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Stopped: "bg-(--tint) text-primary",
  Flagged: "bg-(--tint) text-primary",
  "Not started": "bg-(--subtle) text-foreground/70",
};

/** A campaign's status as a small coloured pill. */
export function StatusBadge({ status }: { status: CampaignStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2 py-px text-[0.6875rem] font-semibold",
        STATUS_TONE[status],
      )}
    >
      {status}
    </span>
  );
}

/** How much of the budget is spent, as a slim bar. */
export function SpendBar({
  budget,
  spent,
  className,
}: {
  budget: number;
  spent: number;
  className?: string;
}) {
  const pct =
    budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  return (
    <div className={className}>
      <div
        role="meter"
        aria-label="Budget spent"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-1.5 overflow-hidden rounded-full bg-(--subtle)"
      >
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs text-muted">{pct}% of the budget spent</p>
    </div>
  );
}

/** An empty state: one line and an optional action. */
export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <Panel className="py-12 text-center">
      <p className="font-semibold text-foreground">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </Panel>
  );
}

/**
 * A filter dropdown with a search box at the top, for long lists such as
 * the 37 states. Type to narrow, arrows to move, Enter to pick, Esc to
 * close. "All" clears it.
 */
export function SearchSelect({
  label,
  allLabel,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  /** The "no filter" choice; defaults to "All <label>". */
  allLabel?: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  className?: string;
  /** Kept for older call sites; fields are now always white with a border. */
  filled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();

  const items = useMemo(() => {
    const t = q.trim().toLowerCase();
    const hits = options.filter((o) => o.toLowerCase().includes(t));
    return t ? hits : ["", ...hits];
  }, [q, options]);

  // Close when clicking anywhere outside.
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
  };
  const toggle = () => {
    setQ("");
    setActive(0);
    setOpen((o) => !o);
  };

  return (
    <div ref={box} className={cn("relative", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={toggle}
        className={cn(
          "inline-flex h-10 w-full items-center justify-between gap-2 rounded-[7px] pr-3 pl-3.5 text-left text-[0.8125rem] outline-none focus-visible:shadow-[0_0_0_1.5px_var(--primary)]",
          "border border-(--field-line) bg-(--card)",
          open && "shadow-[0_0_0_1.5px_var(--primary)]",
          value ? "text-foreground" : "text-muted",
        )}
      >
        <span className="truncate">{value || allLabel || label}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted" />
      </button>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-1.5 w-full min-w-56 overflow-hidden rounded-[7px] bg-(--card) shadow-[0_12px_32px_rgb(0_0_0/0.12)] ring-1 ring-foreground/8">
          <div className="flex items-center gap-2 border-b border-(--line) px-3">
            <SearchIcon className="size-4 shrink-0 text-muted" />
            <input
              autoFocus
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((a) => Math.min(a + 1, items.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((a) => Math.max(a - 1, 0));
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (items[active] !== undefined) pick(items[active]);
                } else if (e.key === "Escape") {
                  setOpen(false);
                }
              }}
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={`${listId}-${active}`}
              aria-label={`Search ${label.toLowerCase()}`}
              placeholder={`Search ${label.toLowerCase()}`}
              className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </div>
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            className="max-h-64 overflow-y-auto p-1"
          >
            {items.map((o, k) => (
              <li
                key={o || "__all"}
                id={`${listId}-${k}`}
                role="option"
                aria-selected={o === value}
                onMouseEnter={() => setActive(k)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(o);
                }}
                className={cn(
                  "flex h-9 cursor-pointer items-center rounded-[4px] px-3 text-sm",
                  k === active && "bg-(--hover)",
                  o === value
                    ? "font-semibold text-primary"
                    : "text-foreground",
                )}
              >
                {o || allLabel || `All ${label.toLowerCase()}`}
              </li>
            ))}
            {items.length === 0 && (
              <li className="px-3 py-3 text-sm text-muted">No matches</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * A search that starts as a small round button and widens into the search
 * box when clicked (or focused), then shrinks back when you leave it empty.
 */
export function ExpandingSearch({
  value,
  onChange,
  placeholder,
  width = "w-72",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  width?: string;
}) {
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const open = focused || value.length > 0;

  return (
    <div
      onClick={() => input.current?.focus()}
      className={cn(
        "relative h-10 cursor-text overflow-hidden rounded-[7px] border border-(--field-line) bg-(--card) transition-[width,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        open
          ? cn(width, "ring-primary")
          : "w-9 ring-(--line) hover:ring-foreground/25",
      )}
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-foreground/50" />
      <input
        ref={input}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onChange("");
            input.current?.blur();
          }
        }}
        aria-label={placeholder}
        placeholder={open ? placeholder : ""}
        className={cn(
          "h-full w-full bg-transparent pr-4 pl-9 text-[0.8125rem] outline-none placeholder:text-muted",
          !open && "cursor-pointer",
        )}
      />
    </div>
  );
}

/** A filter or field with a small label above it. */
export function Labelled({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 px-1 text-xs font-semibold text-foreground/70">
        {label}
      </p>
      {children}
    </div>
  );
}

/** The title row of a side "Filters" card, with "Clear all" when in use. */
export function FiltersHead({
  active,
  onClear,
}: {
  active: boolean;
  onClear: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[0.9375rem] font-semibold text-foreground">
        Filters
      </h2>
      {active && (
        <button
          type="button"
          onClick={onClear}
          className="text-xs font-semibold text-primary hover:underline"
        >
          Clear all
        </button>
      )}
    </div>
  );
}

/**
 * Phones and tablets: the page's filters folded into one "Filters" row
 * under the page header (tap to open), showing how many are on. Wide
 * screens show the same filters in the side column instead.
 */
export function MobileFilters({
  active,
  onClear,
  children,
}: {
  active: number;
  onClear: () => void;
  children: ReactNode;
}) {
  return (
    <details className="group rounded-[7px] bg-(--card) lg:hidden">
      <summary className="flex h-11 cursor-pointer list-none items-center gap-2 px-4 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        Filters
        {active > 0 && (
          <span className="grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-primary px-1 text-[0.625rem] font-bold text-white">
            {active}
          </span>
        )}
        <ChevronDownIcon className="ml-auto size-4 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-(--line) px-4 pt-4 pb-4">
        {children}
        {active > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="mt-4 text-xs font-semibold text-primary"
          >
            Clear all
          </button>
        )}
      </div>
    </details>
  );
}

/**
 * An advanced filter: a "Filters" button (with a count when any are on)
 * that opens a clean panel of filter groups, with "Clear all" and a "Show
 * N results" button. A dropdown panel on wide screens, a bottom sheet on
 * phones. Closes on outside click or Esc.
 */
export function FilterMenu({
  active,
  onClear,
  results,
  children,
}: {
  active: number;
  onClear: () => void;
  /** e.g. "6 campaigns", for the "Show 6 campaigns" button. */
  results: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", off);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", off);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-[7px] px-3.5 text-[0.8125rem] font-semibold transition-colors",
          open || active
            ? "bg-(--pill) text-(--ink-accent)"
            : "border border-(--field-line) bg-(--card) text-foreground/75 hover:text-foreground",
        )}
      >
        <FilterIcon className="size-4" />
        Filters
        {active > 0 && (
          <span className="grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-primary px-1 text-[0.625rem] font-bold text-white">
            {active}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* Phones: dim the page behind the sheet. */}
          <div
            aria-hidden
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[55] bg-black/35 backdrop-blur-[6px] sm:hidden"
          />
          <div
            role="dialog"
            aria-label="Filters"
            className="fixed inset-x-0 bottom-0 z-[60] flex max-h-[85dvh] flex-col rounded-t-[18px] bg-(--card) pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_40px_rgb(0_0_0/0.2)] sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:bottom-auto sm:mt-2 sm:max-h-none sm:w-[19rem] sm:rounded-[10px] sm:pb-0 sm:shadow-[0_16px_48px_rgb(0_0_0/0.14)] sm:ring-1 sm:ring-(--line)"
          >
            <span className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-foreground/15 sm:hidden" />
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <p className="text-[0.9375rem] font-semibold text-foreground">
                Filters
              </p>
              {active > 0 && (
                <button
                  type="button"
                  onClick={onClear}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pt-1 pb-4 sm:overflow-visible">
              {children}
            </div>
            <div className="border-t border-(--line) p-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-10 w-full rounded-full bg-primary text-[0.8125rem] font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Show {results}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * One filter group as clickable chips (pick one; click again to clear),
 * with an optional coloured dot per option.
 */
export function ChipGroup({
  label,
  options,
  value,
  onChange,
  dots,
  counts,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  dots?: Record<string, string>;
  counts?: Record<string, number>;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold text-foreground/70">
        {label}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const on = value === o;
          return (
            <button
              key={o}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? "" : o)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs transition-colors",
                on
                  ? "bg-primary font-semibold text-white"
                  : "bg-(--hover) text-foreground/80 hover:text-foreground",
              )}
            >
              {dots?.[o] && (
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    on ? "bg-white" : dots[o],
                  )}
                />
              )}
              {o}
              {counts && (
                <span className={cn(on ? "text-white/75" : "text-muted")}>
                  {counts[o] ?? 0}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * The search-and-filter bar under a page header: one white card with a
 * search box (taking the room) and, when given, the Filters button.
 */
export function Toolbar({
  value,
  onChange,
  placeholder,
  filters,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  filters?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 rounded-[7px] bg-(--card) p-2">
      <SearchBox
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        filled
        className="min-w-0 flex-1"
      />
      {filters}
    </div>
  );
}

/** A two-way (or few-way) toggle, e.g. All / Mine, inside the filter panel. */
export function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 px-1 text-xs font-semibold text-foreground/70">
        {label}
      </p>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex rounded-full bg-(--hover) p-1"
      >
        {options.map((o) => {
          const on = o === value;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o)}
              className={cn(
                "h-7 flex-1 rounded-full text-xs transition-colors",
                on
                  ? "bg-(--card) font-semibold text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
                  : "text-foreground/60 hover:text-foreground",
              )}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}
