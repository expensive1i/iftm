import { IconBase, type IconProps } from "./icon-base";

/**
 * The sidebar toggle: a panel with its side rail, and a small arrow that
 * points the way the sidebar will move (in when open, out when closed).
 */
export function SidebarIcon({
  collapsed,
  ...props
}: IconProps & { collapsed?: boolean }) {
  return (
    <IconBase {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="4" />
      <path d="M9.5 4.5v15" />
      <path
        d={
          collapsed
            ? "m13.6 10 1.7 1.6c.2.2.2.6 0 .8L13.6 14"
            : "m15.6 10-1.7 1.6c-.2.2-.2.6 0 .8l1.7 1.6"
        }
      />
    </IconBase>
  );
}
