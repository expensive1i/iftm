import { IconBase, type IconProps, solid } from "./icon-base";

/** Groups: three people together. */
export function GroupsIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <circle cx="12" cy="8" r="3.1" fill={solid(active)} />
      <path
        d="M6.8 18.4c0-2.6 2.3-4.3 5.2-4.3s5.2 1.7 5.2 4.3c0 .6-.5 1.1-1.1 1.1H7.9c-.6 0-1.1-.5-1.1-1.1Z"
        fill={solid(active)}
      />
      <circle cx="5.6" cy="9.6" r="2" />
      <circle cx="18.4" cy="9.6" r="2" />
      <path d="M2.8 17.6c0-1.6.9-2.8 2.4-3.3M21.2 17.6c0-1.6-.9-2.8-2.4-3.3" />
    </IconBase>
  );
}
