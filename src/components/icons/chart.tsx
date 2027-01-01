import { IconBase, type IconProps, solid } from "./icon-base";

/** Analytics: three rounded bars on a soft baseline. */
export function ChartIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <rect
        x="4.5"
        y="11"
        width="4"
        height="8.5"
        rx="1.6"
        fill={solid(active)}
      />
      <rect
        x="10"
        y="5"
        width="4"
        height="14.5"
        rx="1.6"
        fill={solid(active)}
      />
      <rect
        x="15.5"
        y="8.5"
        width="4"
        height="11"
        rx="1.6"
        fill={solid(active)}
      />
    </IconBase>
  );
}
