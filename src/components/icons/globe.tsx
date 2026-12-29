import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Countries: a round globe with soft lines. */
export function GlobeIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <circle cx="12" cy="12" r="8.5" fill={solid(active)} />
      <path
        d="M3.8 9.5h16.4M3.8 14.5h16.4M12 3.5c-2.3 2.3-3.3 5.2-3.3 8.5s1 6.2 3.3 8.5c2.3-2.3 3.3-5.2 3.3-8.5s-1-6.2-3.3-8.5Z"
        stroke={knock(active)}
      />
    </IconBase>
  );
}
