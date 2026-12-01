import { IconBase, type IconProps, solid, knock } from "./icon-base";

/** Trends: a rising line inside a soft square. */
export function TrendsIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <rect
        x="3.6"
        y="3.6"
        width="16.8"
        height="16.8"
        rx="5"
        fill={solid(active)}
      />
      <path
        d="m7.8 15 2.8-3c.3-.3.8-.4 1.1-.1l1.6 1.3c.3.3.8.2 1.1-.1L16.4 10M14 9.6h2.6v2.6"
        stroke={knock(active)}
      />
    </IconBase>
  );
}
