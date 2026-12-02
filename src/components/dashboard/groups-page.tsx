"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import {
  Empty,
  FilterMenu,
  FilterSelect,
  Labelled,
  PageGrid,
  PageIntro,
  Segmented,
  Stat,
  Toolbar,
} from "@/components/dashboard/ui";
import { LockIcon, PlusIcon } from "@/components/icons";
import {
  CATEGORIES,
  allGroups,
  type GroupDetail,
} from "@/lib/dashboard/campaigns";

const TOPICS = ["General", ...CATEGORIES];
import { cn } from "@/lib/utils";

/*
 * Groups: every group or the ones you're in, searchable. Each card has the
 * group's photo, name (with a lock when private), state and topic, what it
 * does, its members and Join (or "Request" for private groups).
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
        meta={
          <>
            <Stat n={allGroups.length} label="groups" />
            <Stat
              n={allGroups.filter((g) => g.joined).length}
              label="you're in"
              dot="bg-primary"
            />
          </>
        }
        action={
          <Link
            href="/groups/new"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-[0.8125rem] font-semibold whitespace-nowrap text-white transition-colors hover:bg-primary-hover"
          >
            <PlusIcon className="size-4" />
            Create group
          </Link>
        }
      />

      <Toolbar
        value={q}
        onChange={setQ}
        placeholder="Search groups by name, state or topic"
        filters={
          <FilterMenu
            active={[view, topic].filter(Boolean).length}
            results={`${list.length} ${list.length === 1 ? "group" : "groups"}`}
            onClear={() => {
              setView("");
              setTopic("");
            }}
          >
            <Segmented
              label="Show"
              options={["All groups", "My groups"]}
              value={view || "All groups"}
              onChange={(v) => setView(v === "My groups" ? v : "")}
            />
            <Labelled label="Topic">
              <FilterSelect
                label="Topic"
                allLabel="All topics"
                value={topic}
                onChange={setTopic}
                options={TOPICS}
                className="w-full"
                filled
              />
            </Labelled>
          </FilterMenu>
        }
      />

      {list.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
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

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[7px] bg-(--card)">
      <div className="relative m-3 mb-0 aspect-[16/9] overflow-hidden rounded-[5px] bg-(--subtle)">
        {g.photo && (
          <Image
            src={g.photo}
            alt=""
            fill
            sizes="(min-width: 1280px) 300px, 30vw"
            // A photo just picked on the create page is a local blob URL.
            unoptimized={g.photo.startsWith("blob:")}
            className="object-cover"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 font-semibold text-foreground">
          <span className="truncate">{g.name}</span>
          {g.private && (
            <LockIcon
              className="size-4 shrink-0 text-muted"
              aria-label="Private"
            />
          )}
        </p>
        <p className="mt-0.5 text-xs text-muted">
          {g.state} · {g.category === "General" ? "General" : g.category}
        </p>
        <p className="mt-3 line-clamp-2 text-sm text-foreground/70">
          {g.about}
        </p>
        <p className="mt-auto pt-3 text-xs text-muted">
          <span className="font-semibold text-foreground">
            {g.members.toLocaleString("en-NG")}
          </span>{" "}
          members
        </p>
        <button
          type="button"
          onClick={() =>
            setState((s) =>
              s !== "idle" ? "idle" : g.private ? "requested" : "joined",
            )
          }
          aria-pressed={state !== "idle"}
          className={cn(
            "mt-4 h-10 rounded-[7px] text-sm font-semibold transition-colors",
            state === "idle"
              ? "bg-(--tint) text-primary hover:bg-(--tint-strong)"
              : "bg-(--hover) text-foreground/70 hover:bg-(--hover)",
          )}
        >
          {label}
        </button>
      </div>
    </article>
  );
}
