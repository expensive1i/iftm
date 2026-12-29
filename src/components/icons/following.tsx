import { IconBase, type IconProps, solid } from "./icon-base";

/** Following: you, with someone behind you. */
export function FollowingIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path d="M15.8 4.9a3.3 3.3 0 0 1 0 6.4" />
      <path d="M18.2 14.2c1.7.6 2.8 2 2.8 3.9 0 .5-.2.9-.6 1.2" />
      <circle cx="9.5" cy="8.2" r="3.6" fill={solid(active)} />
      <path
        d="M3.5 18.4c0-2.8 2.7-4.6 6-4.6s6 1.8 6 4.6c0 .8-.6 1.4-1.4 1.4H4.9c-.8 0-1.4-.6-1.4-1.4Z"
        fill={solid(active)}
      />
    </IconBase>
  );
}
