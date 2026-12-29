import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Posts: a soft card with a photo square and two text lines. */
export function PostsIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <rect
        x="3.5"
        y="4.5"
        width="17"
        height="15"
        rx="3"
        fill={solid(active)}
      />
      <rect x="7" y="8" width="4" height="4" rx="1.2" stroke={knock(active)} />
      <path d="M14 9h3M14 11.5h3M7 15.5h10" stroke={knock(active)} />
    </IconBase>
  );
}
