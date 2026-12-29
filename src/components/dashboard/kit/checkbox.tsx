import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * A square tick box: white with a fine edge, solid red with a white tick
 * when on, a short dash when only some are picked ("mixed").
 */
export function Checkbox({
  checked,
  mixed,
  onChange,
  label,
  className,
}: {
  checked: boolean;
  mixed?: boolean;
  onChange: (on: boolean) => void;
  /** What screen readers announce, e.g. "Pick row 3". */
  label: string;
  className?: string;
}) {
  const on = checked || mixed;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={mixed ? "mixed" : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={cn(
        "grid size-[1.125rem] shrink-0 cursor-pointer place-items-center rounded-[5px] border transition-colors",
        on
          ? "border-primary bg-primary text-white"
          : "border-(--field-line) bg-(--card) hover:border-foreground/35",
        className,
      )}
    >
      {mixed && !checked ? (
        <span className="h-0.5 w-2 rounded-full bg-white" />
      ) : (
        checked && <CheckIcon className="size-3" strokeWidth={3} />
      )}
    </button>
  );
}
