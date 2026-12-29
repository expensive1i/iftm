"use client";

import Image from "next/image";
import Link from "next/link";
import { Children, useCallback, useState, type ReactNode } from "react";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { Button } from "@/components/dashboard/kit/button";
import { PageGrid, Panel } from "@/components/dashboard/ui";
import {
  CheckIcon,
  ChevronRightIcon,
  type IconComponent,
} from "@/components/icons";
import { StatArt, type StatArtName } from "@/components/admin/stat-art";
import { day } from "@/lib/analytics/format";
import type { Person } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

export { useConfirm } from "@/components/dashboard/kit/use-confirm";

/*
 * Pieces every admin page shares, built on the dashboard's own (PageGrid,
 * PageIntro, Panel, Avatar), so the admin looks like the rest of the app.
 */

/**
 * An admin page. Its name and section show in the top bar (from the menu).
 * The body starts with one row: a short line on what the page is for, and
 * the page's main button on the right. `title` stays for reading the code.
 */
export function AdminPage({
  description,
  action,
  after,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  /** A card under the page, full width (no side column, so tables get
      the whole row). */
  after?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PageGrid
      top={
        (description || action) && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            {description && (
              <p className="min-w-0 text-[0.9375rem] text-foreground/70">
                {description}
              </p>
            )}
            {action && (
              <div className="w-full shrink-0 sm:ml-auto sm:w-auto">
                {action}
              </div>
            )}
          </div>
        )
      }
    >
      {children}
      {after}
    </PageGrid>
  );
}

/**
 * The choices for one item ("Keep it", "Hide it", "Remove it"), as real
 * buttons side by side, each with one line under it saying what it does.
 * The colour says how big the step is: dark for the usual one, outline
 * for in-between, red for anything that removes or bans. The current
 * decision shows a tick under its button.
 */
export type Decision = {
  key: string;
  label: string;
  does: string;
  icon?: IconComponent;
  tone?: "dark" | "outline" | "danger";
  /** This is the item's decision now. */
  chosen?: boolean;
  onClick: () => void;
};

export function Decisions({ items }: { items: Decision[] }) {
  return (
    <div
      className={cn(
        "grid gap-x-3 gap-y-5",
        items.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3",
      )}
    >
      {items.map((d) => (
        <div key={d.key}>
          <Button
            block
            variant={
              d.tone === "danger"
                ? "primary"
                : d.tone === "outline"
                  ? "outline"
                  : "dark"
            }
            onClick={d.onClick}
            aria-pressed={d.chosen}
          >
            {d.icon && <d.icon className="size-4" />}
            {d.label}
          </Button>
          <p className="mt-2 px-1 text-xs leading-5 text-muted">{d.does}</p>
          {d.chosen && (
            <p className="mt-1 flex items-center gap-1 px-1 text-xs font-semibold text-(--tag-green-ink)">
              <CheckIcon className="size-3.5" />
              The decision now
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Rows of "what this does" with one button each (e.g. Warn, Suspend,
 * Ban). Same colours as Decisions.
 */
export function ActionRows({
  items,
}: {
  items: {
    title: string;
    does: string;
    button: string;
    tone?: "dark" | "outline" | "danger";
    onClick: () => void;
  }[];
}) {
  return (
    <ul className="divide-y divide-(--line) rounded-[10px] border border-(--line)">
      {items.map((i) => (
        <li
          key={i.title}
          className="flex items-center justify-between gap-4 px-4 py-3.5"
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground">
              {i.title}
            </span>
            <span className="block text-xs text-muted">{i.does}</span>
          </span>
          <Button
            size="md"
            className="min-w-24 shrink-0"
            variant={
              i.tone === "danger"
                ? "primary"
                : i.tone === "dark"
                  ? "dark"
                  : "outline"
            }
            onClick={i.onClick}
          >
            {i.button}
          </Button>
        </li>
      ))}
    </ul>
  );
}

/** A white card with a small heading and an optional "See all" link. */
export function Card({
  title,
  href,
  linkLabel = "See all",
  action,
  className,
  children,
}: {
  title?: string;
  href?: string;
  linkLabel?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Panel className={cn("p-5", className)}>
      {(title || href || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && (
            <h2 className="text-[0.9375rem] font-semibold text-foreground">
              {title}
            </h2>
          )}
          {action}
          {href && (
            <Link
              href={href}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-foreground/60 hover:text-foreground"
            >
              {linkLabel}
              <ChevronRightIcon className="size-3.5" />
            </Link>
          )}
        </div>
      )}
      {children}
    </Panel>
  );
}

/**
 * A row of stats in one white card, split by fine lines: stacked on phones,
 * side by side from tablets up. Four stats sit two by two until there's
 * room for all four in a row, so their names are never cut off. Put
 * <Stat>s inside.
 */
export function StatStrip({ children }: { children: ReactNode }) {
  const four = Children.count(children) === 4;
  return (
    // The hairlines are the strip's own colour showing through 1px gaps, so
    // they're right in any arrangement.
    <section
      className={cn(
        "grid gap-px overflow-hidden rounded-[7px] bg-(--line)",
        four
          ? "sm:grid-cols-2 xl:grid-cols-4"
          : "sm:auto-cols-fr sm:grid-flow-col",
      )}
    >
      {children}
    </section>
  );
}

/**
 * One stat in a StatStrip: its name, the number with one small line under
 * it, and its own drawing (StatArt) in the bottom-right corner. With
 * `href` the whole stat is a link and the line gets a small arrow. Every
 * stat in the admin uses this, so they all look the same.
 */
export function Stat({
  label,
  value,
  art,
  note,
  href,
}: {
  label: string;
  value: ReactNode;
  art: StatArtName;
  note?: string;
  href?: string;
}) {
  const body = (
    <>
      <span className="block truncate text-xs font-semibold text-foreground/70">
        {label}
      </span>
      <span className="mt-1.5 block text-2xl leading-none font-bold text-foreground tabular-nums">
        {value}
      </span>
      {note && (
        <span className="mt-1.5 flex items-center gap-0.5 truncate text-xs text-muted group-hover:text-foreground">
          {note}
          {href && (
            <ChevronRightIcon className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
          )}
        </span>
      )}
      <StatArt
        name={art}
        className="absolute right-3 bottom-2.5 transition-transform group-hover:scale-105"
      />
    </>
  );
  const cell = "group relative block min-w-0 bg-(--card) py-3.5 pr-18 pl-5";
  return href ? (
    <Link href={href} className={cell}>
      {body}
    </Link>
  ) : (
    <div className={cell}>{body}</div>
  );
}

/** A person in a table: face, name (with badge), and one small line. */
export function PersonCell({
  person,
  sub,
}: {
  person: Person | null;
  sub?: ReactNode;
}) {
  if (!person)
    return (
      <span className="flex items-center gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--subtle) text-[0.625rem] font-bold text-muted">
          ?
        </span>
        <span className="text-foreground/70 italic">No name given</span>
      </span>
    );
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar person={person} size="sm" />
      <span className="min-w-0">
        <Name
          person={person}
          className="max-w-[14rem] truncate font-semibold text-foreground"
        />
        {sub && (
          <span className="block truncate text-[0.6875rem] text-muted">
            {sub}
          </span>
        )}
      </span>
    </span>
  );
}

/** A day in a table ("3 Dec 2026"), or a dash when there isn't one. */
export function When({ iso }: { iso: string | null | undefined }) {
  return (
    <span className="whitespace-nowrap text-foreground/70">
      {iso ? day(iso) : "—"}
    </span>
  );
}

/** The few things to know at a glance, in boxes side by side. */
export function Glance({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-[10px] border border-(--line) bg-(--line) sm:grid-cols-3">
      {rows.map(([k, v]) => (
        <div key={k} className="min-w-0 bg-(--card) px-4 py-3">
          <p className="text-[0.6875rem] text-muted">{k}</p>
          <p className="mt-0.5 truncate text-[0.8125rem] font-semibold text-foreground">
            {v}
          </p>
        </div>
      ))}
    </div>
  );
}

/** The main thing in a row: a small photo, its name, and one quiet line. */
export function ItemCell({
  photo,
  icon: Glyph,
  title,
  sub,
}: {
  photo?: string;
  /** Shown when there's no photo. */
  icon?: IconComponent;
  title: string;
  sub?: ReactNode;
}) {
  return (
    <span className="flex w-full items-center gap-3">
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-[7px] bg-(--hover) text-muted">
        {photo ? (
          <Image
            src={photo}
            alt=""
            fill
            sizes="40px"
            className="object-cover"
          />
        ) : (
          Glyph && <Glyph className="size-4" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="row-title block truncate font-semibold text-foreground">
          {title}
        </span>
        {sub && (
          <span className="block truncate text-[0.6875rem] text-muted">
            {sub}
          </span>
        )}
      </span>
    </span>
  );
}

/** For the column that takes the room left over, so its words cut off
    with "…" and the table never scrolls sideways on a computer. */
export const WIDE_COLUMN = "w-full max-w-0 min-w-[14rem]";

/** Label / value pairs for a side panel: two columns, hairlines between. */
export function Details({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-8 sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="min-w-0 border-b border-(--line) py-3">
          <dt className="text-[0.6875rem] text-muted">{k}</dt>
          <dd className="mt-0.5 text-[0.8125rem] font-medium break-words text-foreground">
            {v}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A heading inside a side panel, in plain sentence case. */
export function PanelHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-8 mb-3 text-[0.9375rem] font-semibold text-foreground first:mt-0">
      {children}
    </h3>
  );
}

/**
 * Tabs inside a side panel, so a long item reads in short parts
 * ("Overview", "Details", "Notes 2"). The bar sticks to the top while the
 * part scrolls. Key the parent by the item so it opens on the first tab.
 */
export function PanelTabs({
  tabs,
}: {
  tabs: { label: string; count?: number; content: ReactNode }[];
}) {
  const [at, setAt] = useState(0);
  return (
    <>
      <div
        role="tablist"
        className="sticky -top-5 z-10 -mx-5 -mt-5 mb-5 flex [scrollbar-width:none] gap-6 overflow-x-auto border-b border-(--line) bg-(--card) px-5 sm:-top-6 sm:-mx-8 sm:-mt-6 sm:mb-6 sm:px-8"
      >
        {tabs.map((t, i) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            aria-selected={i === at}
            onClick={() => setAt(i)}
            className={cn(
              "relative flex h-12 shrink-0 cursor-pointer items-center gap-1.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors",
              i === at
                ? "text-foreground"
                : "text-foreground/55 hover:text-foreground",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span className="rounded-full bg-(--hover) px-1.5 text-[0.6875rem] font-semibold text-foreground/60 tabular-nums">
                {t.count}
              </span>
            )}
            {i === at && (
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-foreground"
              />
            )}
          </button>
        ))}
      </div>
      <div role="tabpanel">{tabs[at]?.content}</div>
    </>
  );
}

/**
 * A page's rows as state, with helpers to change or remove some by id. For
 * the pages the API has nothing for yet: changes stay in the page.
 */
export function useRows<T extends { id: string }>(initial: readonly T[]) {
  const [rows, setRows] = useState<T[]>(() => [...initial]);
  const patch = useCallback(
    (ids: string[], change: Partial<T> | ((r: T) => Partial<T>)) =>
      setRows((rs) =>
        rs.map((r) =>
          ids.includes(r.id)
            ? { ...r, ...(typeof change === "function" ? change(r) : change) }
            : r,
        ),
      ),
    [],
  );
  const remove = useCallback(
    (ids: string[]) => setRows((rs) => rs.filter((r) => !ids.includes(r.id))),
    [],
  );
  const add = useCallback((row: T) => setRows((rs) => [row, ...rs]), []);
  return { rows, patch, remove, add };
}

/** "3 things" / "1 thing". */
export const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString("en")} ${n === 1 ? one : many}`;
