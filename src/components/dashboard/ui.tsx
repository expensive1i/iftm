"use client";

import { useRef, useState, type ReactNode } from "react";

import { FilterIcon, SearchIcon } from "@/components/icons";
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
        "grid grid-cols-[minmax(0,1fr)] gap-3 px-3 pt-4 pb-8 lg:pt-7",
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
        <h1 className="page-title text-base font-semibold text-foreground">
          {title}
        </h1>
        {description && <p className="text-xs text-muted">{description}</p>}
        {meta && (
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] text-muted">
            {meta}
          </p>
        )}
      </div>
      {/* Phones: the action (e.g. Create new campaign) spans the width. */}
      {action && <div className="w-full shrink-0 sm:w-auto">{action}</div>}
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
  filterOpen,
  filterCount = 0,
  onFilter,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
  /** Kept for older call sites; fields are now always white with a border. */
  filled?: boolean;
  /** With `onFilter`, a filter icon inside the box on the right opens the
      advanced filters; a red count shows how many are on. */
  filterOpen?: boolean;
  filterCount?: number;
  onFilter?: () => void;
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
          "h-10 w-full rounded-md pl-9 text-[0.8125rem] outline-none placeholder:text-muted focus:shadow-[0_0_0_1.5px_var(--primary)]",
          onFilter ? "pr-12" : "pr-4",
          "border border-(--field-line) bg-(--card)",
        )}
      />
      {onFilter && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onFilter();
          }}
          aria-label="Advanced filters"
          aria-expanded={filterOpen}
          title="Advanced filters"
          className={cn(
            "absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-md transition-colors",
            filterOpen || filterCount
              ? "bg-(--tint) text-primary"
              : "text-foreground/55 hover:bg-(--hover) hover:text-foreground",
          )}
        >
          <FilterIcon className="size-4" />
          {filterCount > 0 && (
            <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.5625rem] font-bold text-white ring-2 ring-(--card)">
              {filterCount}
            </span>
          )}
        </button>
      )}
    </label>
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

/**
 * The search-and-filter bar under a page header: one white card with a
 * search box (taking the room) and, under a fine line, the filter pills.
 */
export function Toolbar({
  value,
  onChange,
  placeholder,
  filters,
  filterCount,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  filters?: ReactNode;
  /** When given, the children are advanced filters: hidden until the
      filter icon in the search box is clicked (or while any are on). */
  filterCount?: number;
  /** Shown under the search inside the same card (filter pills, tabs). */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const advanced = filterCount !== undefined;
  const show = !advanced || open || (filterCount ?? 0) > 0;
  return (
    <div className="rounded-md bg-(--card) p-2">
      <div className="flex items-center gap-2">
        <SearchBox
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          filled
          className="min-w-0 flex-1"
          {...(advanced && {
            onFilter: () => setOpen((o) => !o),
            filterOpen: show,
            filterCount,
          })}
        />
        {filters}
      </div>
      {children && show && (
        <div className="mt-2 border-t border-(--line) px-1 pt-2.5 pb-0.5">
          {children}
        </div>
      )}
    </div>
  );
}
