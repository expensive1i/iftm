"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";

import { Icon } from "@/components/dashboard/icon";
import { cn } from "@/lib/utils";

/**
 * Follow / Following toggle (local only until the API is connected). Small
 * ones are soft red; the big one on a profile is the solid red main action.
 */
export function FollowButton({ big }: { big?: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setOn((o) => !o)}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1 rounded-[7px] font-semibold transition-colors",
        big ? "h-11 flex-1 text-sm" : "h-8 px-3.5 text-xs",
        on
          ? "bg-(--hover) text-foreground"
          : big
            ? "bg-primary text-white hover:bg-primary-hover"
            : "bg-(--tint) text-primary hover:bg-(--tint-strong)",
      )}
    >
      {on && <Icon icon={Tick02Icon} strokeWidth={2.4} className="size-3.5" />}
      {on ? "Following" : "Follow"}
    </button>
  );
}
