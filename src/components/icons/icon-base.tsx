import type { ReactNode, SVGProps } from "react";

/*
 * Follow The Money's own icon set, drawn in-house on a 24×24 grid.
 * Soft by design: round caps and joins, generous corner radii, and no
 * sharp points. A 1.8px outline when off; solid when `active`, with the
 * inner details knocked out in white. Size and colour come from the
 * caller (`className="size-6 text-primary"`), so any page can use them.
 */
export type IconProps = { active?: boolean } & Omit<
  SVGProps<SVGSVGElement>,
  "children"
>;
export type IconComponent = (props: IconProps) => ReactNode;

export function IconBase({
  active,
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-active={active || undefined}
      {...props}
    >
      {children}
    </svg>
  );
}

/** Fill for the solid (active) state. */
export const solid = (active?: boolean) => (active ? "currentColor" : "none");
/**
 * Stroke for inner details: knocked out of a solid shape. White by default;
 * a parent can set `--icon-knock` (e.g. the sidebar's red pill, where the
 * solid icon itself is white) so the details stay visible.
 */
export const knock = (active?: boolean) =>
  active ? "var(--icon-knock, #fff)" : "currentColor";
