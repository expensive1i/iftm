"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { Empty, PageGrid, PageIntro, Toolbar } from "@/components/dashboard/ui";
import { Avatar } from "@/components/dashboard/avatar";
import { FilterPill, FilterPills } from "@/components/dashboard/filter-pills";
import { LockIcon, PlusIcon } from "@/components/icons";
import {
  CATEGORIES,
  allGroups,
  type GroupDetail,
} from "@/lib/dashboard/campaigns";

const TOPICS = ["General", ...CATEGORIES];
import { people } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

/*
 * Groups: every group or the ones you're in, searchable. Facebook-style
 * group rows, two across: a square photo, the name (with a lock when
 * private), public or private · members · state, what it does, a few
 * member faces with the topic, and Join (or "Request" for private groups).
 */
export function GroupsPage() {
  const [view, setView] = useState(""); // "" = all, or "My groups"
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("");
  const term = q.trim().toLowerCase();
  const list = allGroups.filter(
    (g) =>
      (!view || g.joined) &&
      (!topic || g.category === topic) &&
      (!term ||
        `${g.name} ${g.state} ${g.category} ${g.about}`
          .toLowerCase()
          .includes(term)),
  );

  return (
    <PageGrid>
      <PageIntro
        title="Groups"
        description="Track projects together with people in your state or field."
        action={
          <Link
            href="/groups/new"
            className="flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-[0.8125rem] font-semibold whitespace-nowrap text-white transition-colors hover:bg-primary-hover sm:inline-flex sm:h-9 sm:w-auto"
          >
            <PlusIcon className="size-4" />
            Create group
          </Link>
        }
      />

      <Toolbar
        filterCount={[view, topic].filter(Boolean).length}
        value={q}
        onChange={setQ}
        placeholder="Search groups by name, state or topic"
      >
        <FilterPills
          active={[view, topic].filter(Boolean).length}
          onClear={() => {
            setView("");
            setTopic("");
          }}
        >
          <FilterPill
            label="All groups"
            allLabel="All groups"
            value={view}
            onChange={setView}
            options={["My groups"]}
          />
          <FilterPill
            label="Topic"
            allLabel="Any topic"
            value={topic}
            onChange={setTopic}
            options={TOPICS}
          />
        </FilterPills>
      </Toolbar>

      {list.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {list.map((g) => (
            <GroupCard key={g.id} group={g} />
          ))}
        </div>
      ) : (
        <Empty title="No groups found">Try another name or state.</Empty>
      )}
    </PageGrid>
  );
}

export function GroupCard({ group: g }: { group: GroupDetail }) {
  const [state, setState] = useState<"idle" | "joined" | "requested">(
    g.joined ? "joined" : "idle",
  );
  const label =
    state === "joined"
      ? "Joined"
      : state === "requested"
        ? "Requested"
        : g.private
          ? "Request to join"
          : "Join group";

  // A few faces from the group, Facebook-style.
  const faces = Object.values(people).slice(g.members % 3, (g.members % 3) + 3);

  return (
    <article className="flex flex-col rounded-[7px] bg-(--card) p-4">
      {/* Photo and words side by side */}
      <div className="flex gap-4">
        <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-(--tint)">
          {/* No photo yet: the group's initials on a soft tint. */}
          {!g.photo && (
            <span className="text-xl font-semibold text-primary">
              {g.name
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")}
            </span>
          )}
          {g.photo && (
            <Image
              src={g.photo}
              alt=""
              fill
              sizes="80px"
              // A photo just picked on the create page is a local blob URL.
              unoptimized={g.photo.startsWith("blob:")}
              className="object-cover"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="flex items-center gap-1.5 text-[0.9375rem] font-semibold text-foreground">
            <span className="truncate">{g.name}</span>
            {g.private && (
              <LockIcon
                className="size-3.5 shrink-0 text-muted"
                aria-label="Private"
              />
            )}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {g.private ? "Private" : "Public"} group ·{" "}
            {g.members.toLocaleString("en-NG")} members · {g.state}
          </p>
          <p className="mt-2 line-clamp-2 text-[0.8125rem]/5 text-foreground/70">
            {g.about}
          </p>
        </div>
      </div>
      {/* Faces, topic and Join along the card's full width, from the edge */}
      <div className="mt-3 mt-auto flex items-center justify-between gap-3 border-t border-(--line) pt-3">
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex shrink-0 -space-x-1.5">
            {faces.map((p) => (
              <Avatar
                key={p.handle}
                person={p}
                size="xs"
                className="ring-2 ring-(--card)"
              />
            ))}
          </span>
          <span className="truncate text-xs text-muted">
            {g.category === "General" ? "General" : g.category}
          </span>
        </span>
        <button
          type="button"
          onClick={() =>
            setState((s) =>
              s !== "idle" ? "idle" : g.private ? "requested" : "joined",
            )
          }
          aria-pressed={state !== "idle"}
          className={cn(
            "h-9 shrink-0 rounded-[7px] px-4 text-[0.8125rem] font-semibold transition-colors",
            state === "idle"
              ? "bg-(--tint) text-primary hover:bg-(--tint-strong)"
              : "bg-(--hover) text-foreground/70",
          )}
        >
          {label}
        </button>
      </div>
    </article>
  );
}
