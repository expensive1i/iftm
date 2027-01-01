import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * How far along a guided form is: one continuous line made of the steps'
 * segments, filling red as you go. Under it, each step's mark sits beside
 * its name: a red tick once passed, a red ring with a pulsing dot for the
 * current step, a grey ring for the rest. Click a passed step to go back.
 * Phones show just the step you're on and how far.
 */
export function StepBar({
  steps,
  step,
  onBack,
}: {
  steps: readonly string[];
  step: number;
  onBack: (to: number) => void;
}) {
  return (
    <>
      <ol className="grid grid-cols-4" aria-label="Steps">
        {steps.map((s, k) => {
          const state = k < step ? "done" : k === step ? "current" : "todo";
          return (
            <li key={s}>
              <button
                type="button"
                onClick={() => state === "done" && onBack(k)}
                disabled={state !== "done"}
                aria-current={state === "current" ? "step" : undefined}
                aria-label={`${s}${state === "done" ? " (done)" : ""}`}
                className="group block w-full text-left disabled:cursor-default"
              >
                <span
                  className={cn(
                    "relative block h-1.5 overflow-hidden bg-(--field-line)",
                    k === 0 && "rounded-l-full",
                    k === steps.length - 1 && "rounded-r-full",
                  )}
                >
                  <span
                    className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      width:
                        state === "done"
                          ? "100%"
                          : state === "current"
                            ? "40%"
                            : "0%",
                    }}
                  />
                </span>
                <span className="mt-2.5 hidden min-w-0 items-center gap-1.5 pr-2 sm:flex">
                  <span
                    aria-hidden
                    className={cn(
                      "relative grid size-4 shrink-0 place-items-center rounded-full transition-colors duration-300",
                      state === "done" &&
                        "ftm-tick bg-primary text-white group-hover:bg-primary-hover",
                      state === "current" &&
                        "bg-(--card) ring-[1.5px] ring-primary ring-inset",
                      state === "todo" &&
                        "bg-(--card) ring-[1.5px] ring-(--field-line) ring-inset",
                    )}
                  >
                    {state === "done" && (
                      <CheckIcon draw strokeWidth={3.5} className="size-2.5" />
                    )}
                    {state === "current" && (
                      <span className="ftm-head size-1.5 rounded-full bg-primary" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "truncate text-xs transition-colors",
                      state === "todo"
                        ? "text-muted"
                        : state === "current"
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground/70 group-hover:text-primary",
                    )}
                  >
                    {s}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="-mt-1 flex items-center justify-between text-xs sm:hidden">
        <span className="flex items-center gap-1.5 font-semibold text-foreground">
          <span
            aria-hidden
            className="grid size-4 place-items-center rounded-full ring-[1.5px] ring-primary ring-inset"
          >
            <span className="ftm-head size-1.5 rounded-full bg-primary" />
          </span>
          {steps[step]}
        </span>
        <span className="text-muted">
          {step + 1}/{steps.length}
        </span>
      </p>
    </>
  );
}
