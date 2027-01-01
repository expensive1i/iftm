"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

import { useConfirm } from "@/components/dashboard/kit/use-confirm";
import { useToast } from "@/components/dashboard/toast";
import { LockIcon } from "@/components/icons";
import { call, joinGroup, leaveGroup, requestToJoinGroup } from "@/lib/api";
import { membersOf, type LiveGroup } from "@/lib/groups/live";
import { refreshMyGroups } from "@/lib/groups/mine";
import { cn } from "@/lib/utils";

/** A group's photo, or its initials on a soft tint. Size it with a class. */
export function GroupPhoto({
  group: g,
  className,
}: {
  group: Pick<LiveGroup, "name" | "photo">;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[7px] bg-(--tint) font-semibold text-primary",
        className,
      )}
    >
      {g.photo ? (
        <Image
          src={g.photo}
          alt=""
          fill
          sizes="80px"
          // A photo just picked on the create page is a local blob URL.
          unoptimized={g.photo.startsWith("blob:")}
          className="object-cover"
        />
      ) : (
        g.name
          .split(" ")
          .map((w) => w[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()
      )}
    </span>
  );
}

/** A group as one line: photo, name and size. */
export function GroupRow({ group: g }: { group: LiveGroup }) {
  return (
    <Link href={`/groups/${g.id}`} className="group flex items-center gap-2.5">
      <GroupPhoto group={g} className="size-9 text-xs" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-sm font-semibold text-foreground group-hover:underline">
          <span className="truncate">{g.name}</span>
          {g.private && (
            <LockIcon
              className="size-3 shrink-0 text-muted"
              aria-label="Private"
            />
          )}
        </span>
        <span className="block truncate text-xs text-muted">
          {membersOf(g.members)}
        </span>
      </span>
    </Link>
  );
}

/**
 * Join, ask to join (private groups) or leave. Whoever started the group
 * can't leave it, so they see "Your group".
 */
export function JoinButton({
  group: g,
  onChange,
}: {
  group: LiveGroup;
  /** Told when you joined or left. */
  onChange?: (member: boolean) => void;
}) {
  const given = g.member ? "member" : g.asked ? "asked" : "out";
  const [state, setState] = useState<"member" | "asked" | "out">(given);
  const [from, setFrom] = useState(given);
  if (from !== given) {
    setFrom(given);
    setState(given);
  }
  const busy = useRef(false);
  const [toast, notify] = useToast();
  const [confirm, ask] = useConfirm();

  const run = async (next: typeof state) => {
    if (busy.current) return;
    busy.current = true;
    const at = { path: { id: g.id } };
    const r = await call(
      next === "member"
        ? joinGroup(at)
        : next === "asked"
          ? requestToJoinGroup(at)
          : leaveGroup(at),
      "We couldn’t do that. Please try again.",
    );
    busy.current = false;
    if (!r.ok) return notify(r.message);
    setState(next);
    notify(
      next === "member"
        ? "You joined the group"
        : next === "asked"
          ? "Request sent"
          : "You left the group",
    );
    if (next === "asked") return;
    void refreshMyGroups();
    onChange?.(next === "member");
  };

  const fixed = g.owner || state === "asked";
  return (
    <>
      <button
        type="button"
        disabled={fixed}
        onClick={() =>
          state === "member"
            ? ask(`Leave ${g.name}?`, () => void run("out"), {
                body: g.private
                  ? "You’ll have to ask to join again."
                  : undefined,
                yes: "Leave",
              })
            : void run(g.private ? "asked" : "member")
        }
        className={cn(
          "h-9 shrink-0 rounded-[7px] px-4 text-[0.8125rem] font-semibold transition-colors",
          state === "out" && !g.owner
            ? "bg-(--tint) text-primary hover:bg-(--tint-strong)"
            : "bg-(--hover) text-foreground/70",
        )}
      >
        {g.owner
          ? "Your group"
          : state === "member"
            ? "Joined"
            : state === "asked"
              ? "Requested"
              : g.private
                ? "Ask to join"
                : "Join group"}
      </button>
      {toast}
      {confirm}
    </>
  );
}
