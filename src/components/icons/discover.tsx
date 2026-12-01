import { IconBase, type IconProps, solid, knock } from "./icon-base";

/** Discover: a compass with the Follow The Money needle. */
export function DiscoverIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <circle cx="12" cy="12" r="8.6" fill={solid(active)} />
      <path
        d="M15.2 8.4 13.9 13c-.1.4-.5.8-.9.9l-4.6 1.3c-.4.1-.7-.2-.6-.6l1.3-4.6c.1-.4.5-.8.9-.9l4.6-1.3c.4-.1.7.2.6.6Z"
        fill={active ? "#fff" : "none"}
        stroke={knock(active)}
      />
    </IconBase>
  );
}
