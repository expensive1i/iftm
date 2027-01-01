import { IconBase, type IconProps, solid } from "./icon-base";

/** Announcements: a soft megaphone. */
export function MegaphoneIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M4 10.5c0-1.1.9-2 2-2h2.5l7.2-3.6c.9-.4 1.8.2 1.8 1.1v12c0 .9-.9 1.5-1.8 1.1l-7.2-3.6H6c-1.1 0-2-.9-2-2Z"
        fill={solid(active)}
      />
      <path d="M8.5 15.5 9.6 19c.2.6.7 1 1.3 1h.2c.8 0 1.4-.8 1.1-1.6l-.8-2.3M20 10.5v3" />
    </IconBase>
  );
}
