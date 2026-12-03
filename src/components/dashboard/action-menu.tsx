"use client";

import { useEffect, useId, useRef, useState } from "react";

import { MoreIcon, type IconComponent } from "@/components/icons";
import { cn } from "@/lib/utils";

export type MenuItem = {
  label: string;
  icon: IconComponent;
  onSelect: () => void;
  /** Shown in red (e.g. Delete). */
  danger?: boolean;
  /** A fine line above this item, to start a new group. */
  divide?: boolean;
};

/**
 * A "⋯" button that opens a small white menu under it, right-aligned:
 * an icon and a label per row, like LinkedIn's post menu. Closes on a
 * choice, a click outside, or Esc; ↑ ↓ move between rows.
 */
export function ActionMenu({
  items,
  label = "More actions",
  className,
}: {
  items: MenuItem[];
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    // Start on the first row, so the keyboard works straight away.
    list.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const move = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const rows = [
      ...(list.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []),
    ];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "ArrowDown"
        ? (at + 1) % rows.length
        : (at - 1 + rows.length) % rows.length;
    rows[next]?.focus();
  };

  return (
    <div ref={wrap} className={cn("relative", className)}>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        className={cn(
          "grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-(--hover) hover:text-foreground",
          open && "bg-(--hover) text-foreground",
        )}
      >
        <MoreIcon className="size-4" />
      </button>

      {open && (
        <div
          ref={list}
          id={id}
          role="menu"
          aria-label={label}
          onKeyDown={move}
          className="ftm-pop absolute top-full right-0 z-30 mt-1 w-60 overflow-hidden rounded-[7px] bg-(--card) py-1.5 shadow-[0_8px_30px_rgb(0_0_0/0.12),0_0_0_1px_var(--line)]"
        >
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                it.onSelect();
              }}
              className={cn(
                "flex h-10 w-full items-center gap-3 px-4 text-left text-[0.8125rem] font-medium outline-none hover:bg-(--hover) focus-visible:bg-(--hover)",
                it.danger ? "text-primary" : "text-foreground",
                it.divide && "mt-1.5 border-t border-(--line) pt-px",
              )}
            >
              <it.icon className="size-[1.125rem] shrink-0" />
              <span className="truncate">{it.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
