import { cn } from "@/lib/utils";

/**
 * The look of an on/off switch: a pill track with a white knob that slides
 * right and turns the track red when on. Purely visual; put it inside the
 * button with role="switch" that does the switching.
 */
export function Toggle({ on, className }: { on: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative h-6 w-10 shrink-0 rounded-full transition-colors duration-300",
        on ? "bg-primary" : "bg-(--field-line)",
        className,
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          on && "translate-x-4",
        )}
      />
    </span>
  );
}
