import { IconBase, type IconProps, solid } from "./icon-base";

/** For you: a soft four-point sparkle, picked for you, with a small twin. */
export function ForYouIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M11 5.2c.3-.9 1.6-.9 1.9 0l.9 2.9c.4 1.2 1.3 2.1 2.5 2.5l2.9.9c.9.3.9 1.6 0 1.9l-2.9.9c-1.2.4-2.1 1.3-2.5 2.5l-.9 2.9c-.3.9-1.6.9-1.9 0l-.9-2.9c-.4-1.2-1.3-2.1-2.5-2.5l-2.9-.9c-.9-.3-.9-1.6 0-1.9l2.9-.9c1.2-.4 2.1-1.3 2.5-2.5Z"
        fill={solid(active)}
      />
      <path d="M19 3.2v2.6M17.7 4.5h2.6" />
    </IconBase>
  );
}
