"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { GroupPhoto } from "@/components/dashboard/group-bits";
import { useModal } from "@/components/dashboard/kit/use-modal";
import { ChevronRightIcon, SearchIcon } from "@/components/icons";
import { CampaignThumb } from "@/components/dashboard/campaign-card";
import { useCampaigns } from "@/hooks/use-campaigns";
import { useDebounced } from "@/hooks/use-debounced";
import { useGroups } from "@/hooks/use-groups";
import { usePeople } from "@/hooks/use-people";
import { membersOf, type LiveGroup } from "@/lib/groups/live";
import type { LivePerson } from "@/lib/people/live";
import { placeOf } from "@/lib/campaigns/live";
import { setPendingSearch } from "@/lib/dashboard/search";
import { useMe } from "@/lib/dashboard/me-store";
import { cn } from "@/lib/utils";

/*
 * The dashboard search, as a window: a big search box and live results
 * grouped into campaigns, people and groups. Arrow keys move, Enter opens,
 * Esc (or a click outside) closes; "See all results" opens Campaigns with
 * the words filled in. Opened from the top bar or with Ctrl/⌘ + K.
 */
const NOBODY: LivePerson[] = [];
const NOWHERE: LiveGroup[] = [];

type Hit = {
  key: string;
  group: "Campaigns" | "People" | "Groups";
  href: string;
  title: string;
  sub: string;
  media: ReactNode;
};

export function SearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const me = useMe().person.id;
  const term = useDebounced(q.trim());
  const found = useCampaigns(
    open ? { per_page: 4, s: term || undefined } : null,
  );
  // People and groups once there's something to look for.
  const who = usePeople(
    open && term ? { by: "name", s: term, per_page: 4 } : null,
  );
  const where = useGroups(open && term ? { name: term, per_page: 3 } : null);
  const campaigns = found.list;
  const people = term ? who.list : NOBODY;
  const groupsFound = term ? where.list : NOWHERE;
  const searching =
    found.loading || who.loading || where.loading || term !== q.trim();
  const hits = useMemo<Hit[]>(() => {
    const c: Hit[] = campaigns.map((x) => ({
      key: `c-${x.id}`,
      group: "Campaigns",
      href: `/campaigns/${x.id}`,
      title: x.title,
      sub: [x.category, placeOf({ lga: x.lga, state: x.state })]
        .filter(Boolean)
        .join(" · "),
      media: <CampaignThumb campaign={x} className="size-9" />,
    }));
    const p: Hit[] = people
      .filter((x) => x.id !== me)
      .slice(0, 3)
      .map((x) => ({
        key: `p-${x.id}`,
        group: "People",
        href: `/people/${x.id}`,
        title: x.name,
        sub: [x.role, x.place].filter(Boolean).join(" · "),
        media: <Avatar person={x} size="md" />,
      }));
    const g: Hit[] = groupsFound.map((x) => ({
      key: `g-${x.id}`,
      group: "Groups",
      href: `/groups/${x.id}`,
      title: x.name,
      sub: membersOf(x.members),
      media: <GroupPhoto group={x} className="size-9 text-xs" />,
    }));
    return [...c, ...p, ...g];
  }, [me, campaigns, people, groupsFound]);

  // While open: no page scrolling behind, and the box is focused.
  // The page behind stops scrolling (Esc is handled with the arrow keys).
  useModal(open);
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => input.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [open]);

  if (!open) return null;

  const go = (href: string) => {
    onClose();
    setQ("");
    router.push(href);
  };
  const seeAll = () => {
    setPendingSearch(q.trim());
    go("/campaigns");
  };

  let index = -1;
  const groups = (["Campaigns", "People", "Groups"] as const)
    .map((name) => ({ name, items: hits.filter((h) => h.group === name) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="fixed inset-0 z-[70]">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close search"
        onClick={onClose}
        className="absolute inset-0 bg-black/35 backdrop-blur-[6px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="absolute inset-x-0 top-0 flex max-h-dvh flex-col bg-(--card) sm:inset-x-auto sm:top-[12vh] sm:left-1/2 sm:max-h-[70vh] sm:w-[40rem] sm:-translate-x-1/2 sm:rounded-[12px] sm:shadow-[0_24px_64px_rgb(0_0_0/0.25)]"
      >
        <div className="flex items-center gap-3 border-b border-(--line) px-4">
          <SearchIcon className="size-5 shrink-0 text-foreground/50" />
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, hits.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                if (hits[active]) go(hits[active].href);
                else seeAll();
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
            placeholder="Search campaigns, people, groups"
            aria-label="Search"
            className="h-14 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-foreground/45"
          />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-[5px] border border-(--field-line) px-1.5 py-0.5 text-[0.6875rem] font-medium text-muted"
          >
            Esc
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {groups.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-muted">
              {searching ? "Searching…" : `Nothing found for “${q.trim()}”.`}
            </p>
          ) : (
            groups.map((g) => (
              <div key={g.name} className="mb-1">
                <p className="px-3 pt-2 pb-1 text-[0.6875rem] font-semibold tracking-wider text-muted uppercase">
                  {g.name}
                </p>
                <ul>
                  {g.items.map((h) => {
                    index += 1;
                    const i = index;
                    return (
                      <li key={h.key}>
                        <button
                          type="button"
                          onMouseEnter={() => setActive(i)}
                          onClick={() => go(h.href)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-[7px] px-3 py-2 text-left",
                            i === active && "bg-(--hover)",
                          )}
                        >
                          {h.media}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-foreground">
                              {h.title}
                            </span>
                            <span className="block truncate text-xs text-muted">
                              {h.sub}
                            </span>
                          </span>
                          {i === active && (
                            <ChevronRightIcon className="size-4 shrink-0 text-muted" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <button
          type="button"
          onClick={seeAll}
          className="flex items-center justify-between border-t border-(--line) px-5 py-3 text-sm font-semibold text-(--ink-accent) hover:bg-(--hover)"
        >
          {q.trim()
            ? `See all results for “${q.trim()}”`
            : "Browse all campaigns"}
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
