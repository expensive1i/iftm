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

import { ChevronDownIcon, SearchIcon } from "@/components/icons";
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
}: {
  children: ReactNode;
  aside?: ReactNode;
  /** Show the side column (below the page) on phones and tablets too. */
  asideOnPhones?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1fr)] gap-3 px-3 pt-3 pb-6",
        aside && "lg:grid-cols-[minmax(0,1fr)_20rem]",
      )}
    >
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
  filled,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
  /** Light grey fill, for use inside a white card. */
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
          "h-9 w-full rounded-[7px] pr-4 pl-9 text-[0.8125rem] outline-none placeholder:text-muted focus:shadow-[0_0_0_1.5px_var(--primary)]",
          filled ? "bg-(--hover)" : "bg-(--card)",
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
  filled,
}: {
  label: string;
  /** The "no filter" choice; defaults to "All <label>". Shown in the box
      when it's given, else the label is. */
  allLabel?: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  className?: string;
  /** Light grey fill, for use inside a white card. */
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
          "inline-flex h-9 min-w-0 items-center justify-between gap-2 rounded-[7px] pr-3 pl-3.5 text-left text-[0.8125rem] outline-none focus-visible:shadow-[0_0_0_1.5px_var(--primary)] data-[state=open]:shadow-[0_0_0_1.5px_var(--primary)]",
          filled ? "bg-(--hover)" : "bg-(--card)",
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
          className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[7px] bg-(--card) shadow-[0_12px_32px_rgb(0_0_0/0.12)] ring-1 ring-foreground/8"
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
  filled,
}: {
  label: string;
  /** The "no filter" choice; defaults to "All <label>". */
  allLabel?: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  className?: string;
  /** Light grey fill, for use inside a white card. */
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
          "inline-flex h-9 w-full items-center justify-between gap-2 rounded-[7px] pr-3 pl-3.5 text-left text-[0.8125rem] outline-none focus-visible:shadow-[0_0_0_1.5px_var(--primary)]",
          filled ? "bg-(--hover)" : "bg-(--card)",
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
        "relative h-9 cursor-text overflow-hidden rounded-[7px] bg-(--card) transition-[width,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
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
