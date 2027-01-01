import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/* Small shared pieces for the auth forms. */

/** "Welcome back." with the brand red full stop, and a line under it. */
export function AuthHeading({
  title,
  size = "md",
  children,
}: {
  title: string;
  /** "sm" for longer flows like sign-up, where the form needs the room. */
  size?: "sm" | "md";
  children?: ReactNode;
}) {
  return (
    <div>
      <h1
        className={
          size === "sm"
            ? "[font-family:Cambria,Georgia,serif] text-[1.75rem]/[2.25rem] font-medium text-black sm:text-[1.875rem]/[2.375rem]"
            : "[font-family:Cambria,Georgia,serif] text-[2.25rem]/[2.75rem] font-medium text-black sm:text-[2.5rem]/[3rem]"
        }
      >
        {title}
        <span className="text-primary">.</span>
      </h1>
      {children && (
        <p className="mt-1.5 text-[0.9375rem]/7 text-muted">{children}</p>
      )}
    </div>
  );
}

/** The full-width red submit button; `busy` shows a spinner and its text. */
export function SubmitButton({
  children,
  busy,
}: {
  children: ReactNode;
  /** What to say while waiting, e.g. "Signing in…". */
  busy?: string | false;
}) {
  return (
    <button
      type="submit"
      disabled={!!busy}
      aria-busy={!!busy}
      className="btn-sweep inline-flex h-13 w-full items-center justify-center gap-1.5 rounded-[0.625rem] bg-primary text-base font-semibold text-primary-foreground disabled:cursor-progress disabled:opacity-90"
    >
      {busy ? (
        <>
          <LoaderCircle aria-hidden className="size-5 animate-spin" /> {busy}
        </>
      ) : (
        <>
          {children}
          <ChevronRight aria-hidden className="size-5" />
        </>
      )}
    </button>
  );
}

/** Brings a new message into view: on a long form the top may be off screen. */
const showIt = (el: HTMLElement | null) =>
  el?.scrollIntoView({ block: "nearest" });

/**
 * What went wrong with the form as a whole, e.g. a wrong password. Goes
 * first in the form, right under the heading.
 */
export function FormError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p
      ref={showIt}
      role="alert"
      className="flex scroll-mt-6 gap-2.5 rounded-[0.625rem] bg-[#FDF6F6] px-4 py-3 text-sm/6 text-foreground"
    >
      <CircleAlert
        aria-hidden
        className="mt-0.5 size-5 shrink-0 text-primary"
      />
      {children}
    </p>
  );
}

/** A quiet text button under a form ("Send a new code"). */
export function TextButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "text-sm font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline disabled:text-muted disabled:no-underline",
        className,
      )}
    />
  );
}

/** "‹ Back to log in", under a fine line. */
export function BackToLogin({ onClick }: { onClick?: () => void }) {
  return (
    <p className="mt-8 border-t border-foreground/10 pt-6 text-center">
      <Link
        href="/login"
        onClick={onClick}
        className="inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline"
      >
        <ChevronLeft aria-hidden className="size-4" /> Back to log in
      </Link>
    </p>
  );
}

export function Divider({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 text-xs text-muted">
      <span className="h-px flex-1 bg-foreground/10" />
      {children}
      <span className="h-px flex-1 bg-foreground/10" />
    </div>
  );
}
