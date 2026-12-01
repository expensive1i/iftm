import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Private: a soft padlock. */
export function LockIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <rect x="5" y="10.2" width="14" height="10" rx="3" fill={solid(active)} />
      <path d="M8.4 10.2V8a3.6 3.6 0 0 1 7.2 0v2.2" />
      <path d="M12 14.2v2" stroke={knock(active)} />
    </IconBase>
  );
}
