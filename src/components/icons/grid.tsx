import { IconBase, type IconProps, solid } from "./icon-base";

/** Overview: four soft tiles, one of them taller. */
export function GridIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <rect x="4" y="4" width="7" height="9" rx="2.2" fill={solid(active)} />
      <rect x="13" y="4" width="7" height="5" rx="2.2" fill={solid(active)} />
      <rect x="4" y="15" width="7" height="5" rx="2.2" fill={solid(active)} />
      <rect x="13" y="11" width="7" height="9" rx="2.2" fill={solid(active)} />
    </IconBase>
  );
}
