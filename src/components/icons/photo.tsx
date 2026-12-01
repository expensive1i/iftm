import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Photo: a soft picture frame with a sun and a rolling hill. */
export function PhotoIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <rect
        x="3.6"
        y="4.6"
        width="16.8"
        height="14.8"
        rx="4"
        fill={solid(active)}
      />
      <circle cx="9" cy="9.6" r="1.6" stroke={knock(active)} />
      <path
        d="m4.2 16.6 3.6-3.2c.7-.6 1.7-.6 2.4 0l1.6 1.4c.6.5 1.5.5 2.1-.1l1.7-1.6c.7-.7 1.8-.7 2.5 0l2.2 2.1"
        stroke={knock(active)}
      />
    </IconBase>
  );
}
