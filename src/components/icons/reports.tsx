import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Reports: a soft page with a folded corner and three lines of text. */
export function ReportsIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M7 3.8h6.6c.5 0 .9.2 1.2.5l3.9 3.9c.3.3.5.7.5 1.2v8.8c0 1.6-1.3 2.9-2.9 2.9H7c-1.6 0-2.9-1.3-2.9-2.9V6.7C4.1 5.1 5.4 3.8 7 3.8Z"
        fill={solid(active)}
      />
      <path d="M8.3 12h7.4M8.3 15.4h4.8" stroke={knock(active)} />
    </IconBase>
  );
}
