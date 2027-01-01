import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Website pages: a soft page with a folded corner and lines. */
export function DocumentIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M6 6.5C6 5.1 7.1 4 8.5 4h5.3c.6 0 1.2.3 1.7.7l2.8 2.8c.4.5.7 1.1.7 1.7v8.3c0 1.4-1.1 2.5-2.5 2.5h-8C7.1 20 6 18.9 6 17.5Z"
        fill={solid(active)}
      />
      <path d="M9.5 11.5h5M9.5 15h3.5" stroke={knock(active)} />
    </IconBase>
  );
}
