import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Admin activity (history): a round clock face. */
export function ClockIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <circle cx="12" cy="12" r="8.5" fill={solid(active)} />
      <path d="M12 7.5V12l3 2" stroke={knock(active)} />
    </IconBase>
  );
}
