"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { CloseIcon, ChevronDownIcon, SearchIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * Dribbble-style filters: a slim row of pills under the search, no panel.
 * Each pill opens a small menu. Unset, a pill is outlined ("Status ⌄");
 * once chosen it turns soft red and shows the choice with an × to clear
 * it ("Ongoing ×"). "Clear all" appears at the end when any are on.
 */

/** The row of pills, with "Clear all" when any filter is on. */
export function FilterPills({
  active,
  onClear,
  children,
}: {
  active: number;
  onClear: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {children}
      {active > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="ml-1 text-[0.8125rem] font-semibold text-foreground/60 underline-offset-4 hover:text-foreground hover:underline"
        >
          Clear all
        </button>
      )}
    </div>
  );
}

/**
 * One filter pill. `value` "" means not set: the pill shows `label`.
 * The menu lists `allLabel` (to clear) then the options; long lists get a
 * search box. `dots` adds a small coloured dot before an option.
 */
export function FilterPill({
  label,
  allLabel,
  value,
  onChange,
  options,
  dots,
  quiet,
}: {
  /** Neutral look when chosen (grey, not red), for dense admin tables. */
  quiet?: boolean;
  label: string;
  allLabel?: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  dots?: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const searchable = options.length > 8;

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

  const items = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? options.filter((o) => o.toLowerCase().includes(t)) : options;
  }, [options, q]);

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
    setQ("");
  };

  return (
    <div ref={box} className="relative">
      {value ? (
        // Chosen: soft red, the choice, and an × to clear it.
        <span
          className={cn(
            "inline-flex h-9 items-center rounded-full border text-[0.8125rem] font-semibold",
            quiet
              ? "border-foreground/30 bg-(--hover) text-foreground"
              : "border-primary/30 bg-(--tint) text-primary",
          )}
        >
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-haspopup="listbox"
            className="flex h-full items-center gap-1.5 pl-3.5"
          >
            {dots?.[value] && (
              <span className={cn("size-1.5 rounded-full", dots[value])} />
            )}
            {value}
          </button>
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={`Clear ${label}`}
            className={cn(
              "ml-0.5 grid h-full place-items-center rounded-full pr-2.5 pl-1",
              quiet ? "text-foreground/50 hover:text-foreground" : "text-primary/70 hover:text-primary",
            )}
          >
            <CloseIcon className="size-3.5" strokeWidth={2.4} />
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="listbox"
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-full border bg-(--card) pr-3 pl-3.5 text-[0.8125rem] font-medium transition-colors",
            open
              ? "border-foreground/35 text-foreground"
              : "border-(--field-line) text-foreground/75 hover:border-foreground/30 hover:text-foreground",
          )}
        >
          {label}
          <ChevronDownIcon
            className={cn(
              "size-3.5 text-muted transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
      )}

      {open && (
        <div className="ftm-pop absolute top-full left-0 z-40 mt-2 w-60 overflow-hidden rounded-[12px] bg-(--card) shadow-[0_16px_40px_-12px_rgb(0_0_0/0.25)] ring-1 ring-(--line)">
          {searchable && (
            <label className="flex items-center gap-2 border-b border-(--line) px-3 py-2.5">
              <SearchIcon className="size-4 shrink-0 text-muted" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}`}
                className="w-full bg-transparent text-[0.8125rem] text-foreground outline-none placeholder:text-foreground/40"
              />
            </label>
          )}
          <ul
            role="listbox"
            aria-label={label}
            className="max-h-72 [scrollbar-width:thin] overflow-y-auto p-1.5"
          >
            {!q && (
              <Option on={!value} onClick={() => pick("")}>
                {allLabel ?? `All ${label.toLowerCase()}`}
              </Option>
            )}
            {items.map((o) => (
              <Option key={o} on={value === o} onClick={() => pick(o)}>
                {dots?.[o] && (
                  <span className={cn("size-1.5 rounded-full", dots[o])} />
                )}
                {o}
              </Option>
            ))}
            {items.length === 0 && (
              <li className="px-3 py-2 text-[0.8125rem] text-muted">
                No matches
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function Option({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <li role="option" aria-selected={on}>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex w-full items-center gap-2 rounded-[7px] px-3 py-2 text-left text-[0.8125rem] transition-colors hover:bg-(--hover)",
          on ? "font-semibold text-primary" : "text-foreground/80",
        )}
      >
        {children}
        {on && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="ml-auto size-4"
          >
            <path d="m6 12.5 4 4 8-9" />
          </svg>
        )}
      </button>
    </li>
  );
}
