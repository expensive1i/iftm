"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { useRef, useState } from "react";

import { Icon } from "@/components/dashboard/icon";
import { useToast } from "@/components/dashboard/toast";
import type { Person } from "@/lib/dashboard/sample";
import {
  isFollowing,
  toggleFollow,
  useFollowing,
} from "@/lib/people/following";
import { useMe } from "@/lib/dashboard/me-store";
import { cn } from "@/lib/utils";

/**
 * How a Follow / Following button looks. Small ones are soft red; the big
 * one on a profile is the solid red main action.
 */
export function FollowPill({
  on,
  big,
  disabled,
  onClick,
}: {
  on: boolean;
  big?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1 rounded-[7px] font-semibold transition-colors",
        big ? "h-9 px-5 text-[0.8125rem]" : "h-8 px-3.5 text-xs",
        on
          ? "bg-(--hover) text-foreground"
          : big
            ? "bg-primary text-white hover:bg-primary-hover"
            : "bg-(--pill) text-(--ink-accent) hover:opacity-85",
      )}
    >
      {on && <Icon icon={Tick02Icon} strokeWidth={2.4} className="size-3.5" />}
      {on ? "Following" : "Follow"}
    </button>
  );
}

/**
 * Follow or stop following someone. Changes right away and goes back if it
 * couldn't be saved. Not shown for yourself.
 */
export function FollowButton({
  person,
  big,
  onChange,
}: {
  person: Person & { followed?: boolean };
  big?: boolean;
  /** Told when it was saved, e.g. to change a follower count. */
  onChange?: (on: boolean) => void;
}) {
  const me = useMe().person.id;
  const following = useFollowing();
  // Shown while it saves; then the shared list has it.
  const [pressed, setPressed] = useState<boolean>();
  const busy = useRef(false);
  const [toast, notify] = useToast();
  const { id } = person;
  if (!id || id === me) return null;

  const on = pressed ?? isFollowing(following, { ...person, id });

  const press = async () => {
    if (busy.current) return;
    busy.current = true;
    setPressed(!on);
    const r = await toggleFollow({ ...person, id });
    busy.current = false;
    setPressed(undefined);
    if (r.problem) notify(r.problem);
    else onChange?.(!!r.on);
  };

  return (
    <>
      {/* Until we know, pressing could do the opposite of what it says. */}
      <FollowPill
        on={on}
        big={big}
        disabled={!following}
        onClick={() => void press()}
      />
      {toast}
    </>
  );
}
