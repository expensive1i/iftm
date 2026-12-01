import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

import { cn } from "@/lib/utils";

/**
 * A Hugeicons icon (the dashboard's icon set). Size it with a `size-*`
 * class; decorative unless `label` is given.
 */
export function Icon({
  icon,
  className,
  strokeWidth = 1.7,
  label,
}: {
  icon: IconSvgElement;
  className?: string;
  strokeWidth?: number;
  label?: string;
}) {
  return (
    <HugeiconsIcon
      icon={icon}
      strokeWidth={strokeWidth}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn("size-5 shrink-0", className)}
    />
  );
}
