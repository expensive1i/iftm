import { IconBase, type IconProps, solid, knock } from "./icon-base";

/** Organizations: a rounded office block with a side wing. */
export function OrganizationsIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M4.8 20V7c0-1.5 1.2-2.7 2.7-2.7h5.3c1.5 0 2.7 1.2 2.7 2.7v13Z"
        fill={solid(active)}
      />
      <path d="M15.5 9.5h1.8c1.5 0 2.7 1.2 2.7 2.7V20M3.4 20h17.2" />
      <path d="M8.4 8.4h3.5M8.4 11.7h3.5M8.4 15h3.5" stroke={knock(active)} />
    </IconBase>
  );
}
