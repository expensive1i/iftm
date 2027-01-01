"use client";

import type { FormEvent, ReactNode } from "react";

import { useModal } from "@/components/dashboard/kit/use-modal";
import { cn } from "@/lib/utils";

/*
 * The dashboard's pop-up window: a centred window on computers and tablets,
 * a tall sheet from the bottom on phones (with a grab handle). The page
 * behind dims and blurs, stops scrolling, and a tap outside or Esc closes
 * it. It stays mounted while closed so it can slide and fade, but `inert`
 * switches it off completely, so it never catches clicks or focus.
 *
 * Give the panel its sizes with `className` (e.g. "h-[94dvh] sm:h-auto
 * sm:w-[38rem]"). With `onSubmit` the panel is a <form>.
 */
export function Sheet({
  open,
  onClose,
  label,
  className,
  onSubmit,
  children,
}: {
  open: boolean;
  onClose: () => void;
  /** What screen readers announce, e.g. "Create post". */
  label: string;
  className?: string;
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}) {
  useModal(open, onClose);

  const panel = cn(
    "flex w-full flex-col rounded-t-[18px] bg-(--card) pb-[env(safe-area-inset-bottom)] transition-[transform,opacity,visibility,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "sm:rounded-[12px] sm:pb-0 sm:shadow-[0_24px_64px_rgb(0_0_0/0.25)]",
    open
      ? "pointer-events-auto visible translate-y-0 shadow-[0_-12px_40px_rgb(0_0_0/0.2)] sm:scale-100 sm:opacity-100"
      : // Closed: off screen, then fully hidden once the slide ends, so
        // no edge or shadow peeks out under the tab bar.
        "invisible translate-y-full shadow-none sm:translate-y-0 sm:scale-95 sm:opacity-0",
    className,
  );

  const body = (
    <>
      <span
        aria-hidden
        className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-foreground/15 sm:hidden"
      />
      {children}
    </>
  );

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cn("fixed inset-0 z-[60]", !open && "pointer-events-none")}
    >
      {/* The dimmed page behind */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-black/35 backdrop-blur-[6px] transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="pointer-events-none absolute inset-0 flex items-end sm:items-center sm:justify-center sm:p-6">
        {onSubmit ? (
          <form
            role="dialog"
            aria-modal="true"
            aria-label={label}
            noValidate
            onSubmit={onSubmit}
            className={panel}
          >
            {body}
          </form>
        ) : (
          <section
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={panel}
          >
            {body}
          </section>
        )}
      </div>
    </div>
  );
}
