import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Done: a tick in a circle. */
export function CheckCircleIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <circle cx="12" cy="12" r="8.4" fill={solid(active)} />
      <path d="m8.6 12.2 2.2 2.2c.2.2.5.2.7 0l4-4.2" stroke={knock(active)} />
    </IconBase>
  );
}
