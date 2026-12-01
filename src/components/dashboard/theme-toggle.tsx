"use client";

import { useEffect, useSyncExternalStore, type MouseEvent } from "react";

import { cn } from "@/lib/utils";

/*
 * Light / dark switch for the dashboard top bar. The new theme spreads out
 * from the button in a growing circle (the View Transitions API, where the
 * browser has it), and the icon morphs: the sun's rays draw in and a
 * crescent cuts into it to make the moon. Remembered in this browser;
 * reduced-motion users get an instant switch.
 */
const KEY = "ftm.theme";
const subs = new Set<() => void>();

const isDark = () => document.documentElement.classList.contains("dark");

function useDark() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    isDark,
    () => false,
  );
}

function setDark(next: boolean) {
  document.documentElement.classList.toggle("dark", next);
  try {
    localStorage.setItem(KEY, next ? "dark" : "light");
  } catch {
    /* storage blocked: still switches for this visit */
  }
  subs.forEach((f) => f());
}

/**
 * Keep <html> in step with the dashboard: apply the saved theme when the
 * dashboard opens (also after an in-app move from login), and go back to
 * light when it closes, so the public site is never dark. Returns the
 * clean-up for a useEffect.
 */
export function useDashboardTheme() {
  useEffect(() => {
    let saved = false;
    try {
      saved = localStorage.getItem(KEY) === "dark";
    } catch {
      /* storage blocked: light */
    }
    document.documentElement.classList.toggle("dark", saved);
    subs.forEach((f) => f());
    return () => {
      document.documentElement.classList.remove("dark");
      subs.forEach((f) => f());
    };
  }, []);
}

export function ThemeToggle() {
  const dark = useDark();

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = !dark;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || still) {
      setDark(next);
      return;
    }
    // Grow a circle from the button's centre to the far corner.
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const t = document.startViewTransition(() => setDark(next));
    t.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${end}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 1100,
          easing: "cubic-bezier(0.45, 0, 0.2, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className="my-auto flex h-12 w-20 flex-col items-center justify-center gap-0.5 rounded-[7px] text-xs text-foreground/55 transition-colors hover:text-foreground"
    >
      <SunMoon dark={dark} className="size-6" />
      {dark ? "Dark" : "Light"}
    </button>
  );
}

/** A sun that turns into a moon: rays draw in, a crescent cuts the disc. */
function SunMoon({ dark, className }: { dark: boolean; className?: string }) {
  const ease = "transition-all duration-700 ease-[cubic-bezier(0.45,0,0.2,1)]";
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      aria-hidden
      className={cn(ease, dark && "-rotate-[30deg]", className)}
    >
      <mask id="ftm-moon-cut">
        <rect width="24" height="24" fill="#fff" />
        <circle
          fill="#000"
          className={ease}
          style={{ cx: dark ? 17 : 26, cy: dark ? 7.5 : -2, r: 6 }}
        />
      </mask>
      <circle
        fill={dark ? "currentColor" : "none"}
        mask="url(#ftm-moon-cut)"
        className={ease}
        style={{ cx: 12, cy: 12, r: dark ? 8 : 4.6 }}
      />
      <g
        className={cn(
          ease,
          "origin-center",
          dark ? "scale-50 opacity-0" : "scale-100 opacity-100",
        )}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M12 2.6v1.8" transform={`rotate(${a} 12 12)`} />
        ))}
      </g>
    </svg>
  );
}
