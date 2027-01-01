import { cn } from "@/lib/utils";

/**
 * A small red count bubble, e.g. unread messages. "sm" sits on the corner
 * of an icon (give it a ring in the colour behind it, and its position,
 * with className); "md" sits in a row or list. Shows nothing for 0.
 */
export function CountBadge({
  count,
  size = "md",
  className,
}: {
  count: number;
  size?: "sm" | "md";
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-primary leading-none font-bold text-white",
        size === "sm"
          ? "h-[15px] min-w-[15px] px-[3px] text-[0.5625rem]"
          : "h-5 min-w-5 px-1.5 text-[0.6875rem]",
        className,
      )}
    >
      {count}
    </span>
  );
}
