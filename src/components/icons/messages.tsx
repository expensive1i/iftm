import { IconBase, type IconProps, solid, knock } from "./icon-base";

/** Messages: a rounded speech bubble with a soft tail and two lines. */
export function MessagesIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M4 8c0-2.2 1.8-4 4-4h8c2.2 0 4 1.8 4 4v5.2c0 2.2-1.8 4-4 4h-3.9l-3.6 2.9c-.7.5-1.6 0-1.6-.8v-2.1C5.2 17 4 15.3 4 13.2Z"
        fill={solid(active)}
      />
      <path d="M8.6 9.2h6.8M8.6 12.3h4.2" stroke={knock(active)} />
    </IconBase>
  );
}
