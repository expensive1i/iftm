import type { SVGProps } from "react";

/**
 * Verified: a solid badge with soft scalloped edges and a white tick.
 * Colour it with text-* (the badge takes currentColor).
 */
export function VerifiedIcon({
  active,
  ...props
}: Omit<SVGProps<SVGSVGElement>, "children"> & { active?: boolean }) {
  // The badge is always solid; `active` (passed by menus) changes nothing.
  void active;
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path
        fill="currentColor"
        d="M10.6 2.6a2 2 0 0 1 2.8 0l1.2 1.1c.4.4.9.5 1.4.5l1.6-.1a2 2 0 0 1 2.1 1.8l.2 1.6c0 .5.3 1 .7 1.3l1.3 1a2 2 0 0 1 .4 2.8l-.9 1.3c-.3.4-.4 1-.3 1.5l.4 1.6a2 2 0 0 1-1.5 2.4l-1.6.4c-.5.1-.9.4-1.2.8l-.8 1.4a2 2 0 0 1-2.7.8l-1.5-.7a2 2 0 0 0-1.6 0l-1.5.7a2 2 0 0 1-2.7-.8l-.8-1.4c-.3-.4-.7-.7-1.2-.8l-1.6-.4a2 2 0 0 1-1.5-2.4l.4-1.6c.1-.5 0-1.1-.3-1.5l-.9-1.3a2 2 0 0 1 .4-2.8l1.3-1c.4-.3.7-.8.7-1.3l.2-1.6a2 2 0 0 1 2.1-1.8l1.6.1c.5 0 1-.1 1.4-.5Z"
      />
      <path
        d="m8.4 12.3 2.4 2.4c.2.2.5.2.7 0l4.2-4.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
