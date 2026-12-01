import { CheckmarkBadge01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/dashboard/icon";
import type { Person } from "@/lib/dashboard/sample";
import { cn } from "@/lib/utils";

const SIZES = {
  xs: "size-6 text-[0.625rem]",
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-14 text-base",
  xl: "size-28 text-3xl",
};

/**
 * A person's avatar: their initials on their colour. `ring` adds the red
 * ring used for people with new reports (like a story ring).
 */
export function Avatar({
  person,
  size = "md",
  ring,
  className,
}: {
  person: Person;
  size?: keyof typeof SIZES;
  ring?: boolean;
  className?: string;
}) {
  const initials = person.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold text-white",
        ring && "ring-2 ring-primary ring-offset-2 ring-offset-(--card)",
        SIZES[size],
        className,
      )}
      style={{ backgroundColor: person.tone }}
    >
      {initials}
    </span>
  );
}

/** Name with a red badge for verified trackers. */
export function Name({
  person,
  className,
}: {
  person: Person;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {person.name}
      {person.verified && (
        <Icon
          icon={CheckmarkBadge01Icon}
          label="Verified"
          strokeWidth={2}
          className="size-4 text-primary"
        />
      )}
    </span>
  );
}
