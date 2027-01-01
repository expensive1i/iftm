"use client";

import { useEffect } from "react";

/**
 * While a window (modal, sheet, viewer) is open: the page behind stops
 * scrolling, and Esc closes it. Pass no onClose to only lock the scroll.
 */
export function useModal(open: boolean, onClose?: () => void) {
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
}
