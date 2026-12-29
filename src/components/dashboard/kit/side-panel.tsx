"use client";

import type { ReactNode } from "react";

import { useModal } from "@/components/dashboard/kit/use-modal";
import { CloseIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * A panel that slides in from the right to show one item in full (a
 * report, a user) with its actions at the bottom, while the list stays
 * behind it. Full width on phones; a little over half the page on big
 * screens, so long reports have room. The page behind dims, stops scrolling,
 * and a tap outside or Esc closes it. Like Sheet, it stays mounted while
 * closed (so it can slide) and `inert` switches it off.
 */
export function SidePanel({
  open,
  onClose,
  title,
  top,
  footer,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Shown above the title (e.g. a reference number and a status tag). */
  top?: ReactNode;
  /** The item's actions, pinned to the bottom. */
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  useModal(open, onClose);
  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cn("fixed inset-0 z-[60]", !open && "pointer-events-none")}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-black/30 backdrop-blur-[4px] transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full flex-col bg-(--card) shadow-[-24px_0_64px_rgb(0_0_0/0.18)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[min(88vw,46rem)] lg:w-[min(60vw,62rem)]",
          open ? "translate-x-0" : "translate-x-full",
          className,
        )}
      >
        <header className="flex items-start gap-3 border-b border-(--line) px-5 py-4 sm:px-8 sm:py-5">
          <div className="min-w-0 flex-1">
            {top && (
              <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[0.6875rem] text-muted">
                {top}
              </div>
            )}
            <h2 className="text-xl leading-snug font-semibold tracking-[-0.01em] text-foreground">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-foreground/60 hover:bg-(--hover) hover:text-foreground"
          >
            <CloseIcon className="size-[1.125rem]" />
          </button>
        </header>
        <div className="min-h-0 flex-1 [scrollbar-width:thin] overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
          {children}
        </div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-(--line) px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
            {footer}
          </footer>
        )}
      </section>
    </div>
  );
}
