import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/*
 * The dashboard's buttons: round pills in three looks and three sizes.
 * Use <Button> for actions, <ButtonLink> for links that look like buttons,
 * or buttonClass() to style something else the same way.
 *
 *   <Button onClick={save}>Save</Button>
 *   <Button variant="ghost">Cancel</Button>
 *   <ButtonLink href="/groups/new" variant="primary" block>Create group</ButtonLink>
 */
export type ButtonVariant = "primary" | "dark" | "ghost" | "outline";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover disabled:bg-primary/35",
  /** Solid black (white in dark mode): a main action that isn't red. */
  dark: "bg-foreground text-(--card) hover:bg-foreground/85 disabled:opacity-35",
  ghost: "text-foreground/70 hover:bg-(--hover) hover:text-foreground",
  outline:
    "border border-(--field-line) bg-(--card) text-foreground hover:bg-(--hover)",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-8 px-3.5",
  md: "h-9 px-4",
  lg: "h-10 px-5",
};

type Look = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full width (e.g. the main action on phones). */
  block?: boolean;
  className?: string;
};

export function buttonClass({
  variant = "primary",
  size = "lg",
  block,
  className,
}: Look = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full text-[0.8125rem] font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed",
    VARIANTS[variant],
    SIZES[size],
    block && "w-full",
    className,
  );
}

export function Button({
  variant,
  size,
  block,
  className,
  type = "button",
  ...props
}: Look & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, block, className })}
      {...props}
    />
  );
}

export function ButtonLink({
  variant,
  size,
  block,
  className,
  ...props
}: Look & ComponentProps<typeof Link>) {
  return (
    <Link
      className={buttonClass({ variant, size, block, className })}
      {...props}
    />
  );
}
