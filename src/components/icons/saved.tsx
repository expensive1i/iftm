import { IconBase, type IconProps, solid } from "./icon-base";

/** Saved: a soft bookmark. */
export function SavedIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M6 6.6C6 5.2 7.2 4 8.6 4h6.8C16.8 4 18 5.2 18 6.6v12.5c0 .8-.9 1.3-1.6.8L12 16.8l-4.4 3.1c-.7.5-1.6 0-1.6-.8Z"
        fill={solid(active)}
      />
    </IconBase>
  );
}
