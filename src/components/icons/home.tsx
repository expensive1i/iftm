import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Home (the sidebar's Feed): a soft house with an arched door. */
export function HomeIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M4 10.7c0-.7.3-1.3.9-1.8l5.5-4.4c.9-.7 2.2-.7 3.1 0l5.6 4.4c.6.5.9 1.1.9 1.8v7.2c0 1.5-1.2 2.6-2.6 2.6H6.6C5.2 20.5 4 19.4 4 17.9Z"
        fill={solid(active)}
      />
      <path d="M9.8 20.5v-3.6a2.2 2.2 0 0 1 4.4 0v3.6" stroke={knock(active)} />
    </IconBase>
  );
}
