"use client";

import { Avatar, Name } from "@/components/dashboard/avatar";
import { FollowButton } from "@/components/dashboard/follow-button";
import { Button } from "@/components/dashboard/kit/button";
import { Sheet } from "@/components/dashboard/kit/sheet";
import { PersonLink } from "@/components/dashboard/person-link";
import { CloseIcon } from "@/components/icons";
import { usePeople, type PeopleQuery } from "@/hooks/use-people";

/** People one under another, each with a Follow button. */
export function PeopleList({
  query,
  empty,
}: {
  query: PeopleQuery | null;
  empty: string;
}) {
  const people = usePeople(query);
  if (!people.list.length)
    return (
      <p className="py-8 text-center text-sm text-muted">
        {people.problem ?? (people.loading ? "Loading…" : empty)}
      </p>
    );
  return (
    <>
      <ul className="divide-y divide-(--line)">
        {people.list.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-2.5">
            <PersonLink
              person={p}
              className="flex min-w-0 flex-1 items-center gap-3"
            >
              <Avatar person={p} size="md" />
              <span className="min-w-0">
                <Name
                  person={p}
                  className="block truncate text-sm font-semibold text-foreground"
                />
                <span className="block truncate text-xs text-muted">
                  {[p.role, p.place].filter(Boolean).join(" · ")}
                </span>
              </span>
            </PersonLink>
            <FollowButton person={p} />
          </li>
        ))}
      </ul>
      {people.more && (
        <Button
          variant="ghost"
          size="md"
          block
          disabled={people.adding}
          onClick={people.more}
        >
          {people.adding ? "Loading…" : "Show more"}
        </Button>
      )}
    </>
  );
}

/** The same list in a window: someone's followers, or who they follow. */
export function PeopleSheet({
  title,
  query,
  empty,
  onClose,
}: {
  title: string;
  /** Null while it's closed. */
  query: PeopleQuery | null;
  empty: string;
  onClose: () => void;
}) {
  return (
    <Sheet
      open={!!query}
      onClose={onClose}
      label={title}
      className="max-h-[85dvh] sm:w-[26rem]"
    >
      <header className="flex shrink-0 items-center justify-between border-b border-(--line) px-5 py-3">
        <h2 className="text-[0.9375rem] font-semibold text-foreground">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-8 place-items-center rounded-full text-foreground/60 hover:bg-(--hover) hover:text-foreground"
        >
          <CloseIcon className="size-4" />
        </button>
      </header>
      {/* Opening someone's profile closes the window. */}
      <div
        className="min-h-40 overflow-y-auto px-5 pb-3"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) onClose();
        }}
      >
        <PeopleList query={query} empty={empty} />
      </div>
    </Sheet>
  );
}
