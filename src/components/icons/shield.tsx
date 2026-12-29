import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Admin team and access: a soft shield with a person inside. */
export function ShieldIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M12 3.6c.3 0 .6.1.9.2l5.2 2c.6.2 1 .8 1 1.4v4.4c0 4.4-3 7.6-6.5 8.8-.4.1-.8.1-1.2 0C7.9 19.2 4.9 16 4.9 11.6V7.2c0-.6.4-1.2 1-1.4l5.2-2c.3-.1.6-.2.9-.2Z"
        fill={solid(active)}
      />
      <circle cx="12" cy="10" r="2" stroke={knock(active)} />
      <path
        d="M8.8 15.5c.7-1.3 1.8-2 3.2-2s2.5.7 3.2 2"
        stroke={knock(active)}
      />
    </IconBase>
  );
}
