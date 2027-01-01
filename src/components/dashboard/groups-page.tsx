"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/dashboard/avatar";
import { FilterPill, FilterPills } from "@/components/dashboard/filter-pills";
import { GroupPhoto, JoinButton } from "@/components/dashboard/group-bits";
import { Button, ButtonLink } from "@/components/dashboard/kit/button";
import { Empty, PageGrid, PageIntro, Toolbar } from "@/components/dashboard/ui";
import { LockIcon, PlusIcon } from "@/components/icons";
import { useDebounced } from "@/hooks/use-debounced";
import { useGroups } from "@/hooks/use-groups";
import { membersOf, type LiveGroup } from "@/lib/groups/live";

/*
 * Groups: search by name, all of them or only yours. Each card opens the
 * group; Join works right here (private groups ask their admin first).
 */
const VIEWS = { "My groups": "mine", "Not joined yet": "discover" } as const;

export function GroupsPage() {
  const [view, setView] = useState(""); // "" = all
  const [q, setQ] = useState("");
  const name = useDebounced(q.trim());
  const groups = useGroups({
    per_page: 20,
    name: name || undefined,
    scope: VIEWS[view as keyof typeof VIEWS],
  });

  return (
    <PageGrid>
      <PageIntro
        title="Groups"
        description="Track projects together with people in your state or field."
        action={
          <ButtonLink href="/groups/new" block className="sm:h-9 sm:w-auto">
            <PlusIcon className="size-4" />
            Create group
          </ButtonLink>
        }
      />

      <Toolbar
        filterCount={view ? 1 : 0}
        value={q}
        onChange={setQ}
        placeholder="Search groups by name"
      >
        <FilterPills active={view ? 1 : 0} onClear={() => setView("")}>
          <FilterPill
            label="All groups"
            allLabel="All groups"
            value={view}
            onChange={setView}
            options={Object.keys(VIEWS)}
          />
        </FilterPills>
      </Toolbar>

      {groups.list.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
            {groups.list.map((g) => (
              <GroupCard key={g.id} group={g} />
            ))}
          </div>
          {groups.more && (
            <Button
              variant="outline"
              block
              disabled={groups.adding}
              onClick={groups.more}
            >
              {groups.adding ? "Loading…" : "Show more groups"}
            </Button>
          )}
        </>
      ) : groups.loading ? (
        <Empty title="Loading groups…" />
      ) : groups.problem ? (
        <Empty title={groups.problem}>
          <Button variant="outline" size="md" onClick={groups.retry}>
            Try again
          </Button>
        </Empty>
      ) : (
        <Empty title={name ? "No groups found" : "No groups here yet"}>
          {name ? "Try another name." : "Create one and invite people to join."}
        </Empty>
      )}
    </PageGrid>
  );
}

export function GroupCard({ group: g }: { group: LiveGroup }) {
  return (
    <article className="flex flex-col rounded-[7px] bg-(--card) p-4">
      {/* Photo and words side by side; both open the group */}
      <Link href={`/groups/${g.id}`} className="group flex gap-4">
        <GroupPhoto group={g} className="size-20 rounded-[10px] text-xl" />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="flex items-center gap-1.5 text-[0.9375rem] font-semibold text-foreground">
            <span className="truncate group-hover:underline">{g.name}</span>
            {g.private && (
              <LockIcon
                className="size-3.5 shrink-0 text-muted"
                aria-label="Private"
              />
            )}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {[
              g.private ? "Private group" : "Public group",
              membersOf(g.members),
              g.place,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="mt-2 line-clamp-2 text-[0.8125rem]/5 text-foreground/70">
            {g.about}
          </p>
        </div>
      </Link>
      {/* Who runs it, and Join, along the card's full width */}
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-(--line) pt-3">
        <span className="flex min-w-0 items-center gap-2">
          <Avatar person={g.admin} size="xs" />
          <span className="truncate text-xs text-muted">
            {[`By ${g.admin.name}`, g.category].filter(Boolean).join(" · ")}
          </span>
        </span>
        <JoinButton group={g} />
      </div>
    </article>
  );
}
