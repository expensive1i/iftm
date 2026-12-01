import { IconBase, type IconProps, solid } from "./icon-base";

/** Notifications: a rounded bell. */
export function NotificationsIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M6 15.4V11a6 6 0 0 1 12 0v4.4l1.2 1.5c.6.8 0 1.9-.9 1.9H5.7c-1 0-1.5-1.1-.9-1.9Z"
        fill={solid(active)}
      />
      <path d="M10 21c.5.5 1.2.8 2 .8s1.5-.3 2-.8" />
    </IconBase>
  );
}
