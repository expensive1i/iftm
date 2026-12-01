import { IconBase, type IconProps, solid } from "./icon-base";

/** Profile: one person. */
export function ProfileIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <circle cx="12" cy="7.9" r="3.8" fill={solid(active)} />
      <path
        d="M4.6 18.8c0-3.2 3.3-5.3 7.4-5.3s7.4 2.1 7.4 5.3c0 .9-.7 1.6-1.6 1.6H6.2c-.9 0-1.6-.7-1.6-1.6Z"
        fill={solid(active)}
      />
    </IconBase>
  );
}
