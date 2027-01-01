import { IconBase, type IconProps } from "./icon-base";

/** Unfollow: a person with a minus beside them. */
export function UnfollowIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="9.5" cy="8" r="3.6" />
      <path d="M3.5 19.5c.6-3.3 3.1-5.3 6-5.3s5.4 2 6 5.3" />
      <path d="M16.5 10.5h5" />
    </IconBase>
  );
}
